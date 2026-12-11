/**
 * Automated End-to-End API Verification Script (JSON Storage)
 * Runs against an isolated temporary DATA_DIR so live JSON files are untouched.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'restaurant-api-test-'));
process.env.DATA_DIR = tempDir;
process.env.SKIP_SEED = '1';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_key';

const app = require('../src/app');
const { connectDB } = require('../src/config/db');

async function runTests() {
  await connectDB();

  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api`;

  const req = async (routePath, { method = 'GET', token, body } = {}) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${baseUrl}${routePath}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json();
    return { status: res.status, data };
  };

  try {
    // TC-01: POST /api/auth/register (customer + admin) -> 201 Created
    const custReg = await req('/auth/register', {
      method: 'POST',
      body: {
        name: 'Test Customer',
        email: 'cust@test.com',
        password: 'password123',
        role: 'customer',
      },
    });
    assert.equal(custReg.status, 201);
    assert.ok(custReg.data.token);
    const customerToken = custReg.data.token;

    const adminReg = await req('/auth/register', {
      method: 'POST',
      body: {
        name: 'Test Admin',
        email: 'admin@test.com',
        password: 'password123',
        role: 'admin',
      },
    });
    assert.equal(adminReg.status, 201);
    const adminToken = adminReg.data.token;
    console.log('PASS TC-01: Register customer & admin (201 Created)');

    // TC-02: POST /api/auth/login with wrong password -> 401 Unauthorized
    const badLogin = await req('/auth/login', {
      method: 'POST',
      body: { email: 'cust@test.com', password: 'wrongpassword' },
    });
    assert.equal(badLogin.status, 401);
    console.log('PASS TC-02: Login wrong password (401 Unauthorized)');

    const goodLogin = await req('/auth/login', {
      method: 'POST',
      body: { email: 'cust@test.com', password: 'password123' },
    });
    assert.equal(goodLogin.status, 200);

    // TC-03: POST /api/tables with Customer token -> 403 Forbidden
    const custCreateTable = await req('/tables', {
      method: 'POST',
      token: customerToken,
      body: { tableNumber: 'T-99', capacity: 4 },
    });
    assert.equal(custCreateTable.status, 403);
    console.log('PASS TC-03: Customer blocked from POST /api/tables (403 Forbidden)');

    // Admin creates table -> 201 Created
    const adminCreateTable = await req('/tables', {
      method: 'POST',
      token: adminToken,
      body: { tableNumber: 'T-01', capacity: 4, location: 'Window' },
    });
    assert.equal(adminCreateTable.status, 201);
    const tableId = adminCreateTable.data.data._id;

    // Update table -> 200 OK
    const updateTable = await req(`/tables/${tableId}`, {
      method: 'PUT',
      token: adminToken,
      body: { capacity: 6 },
    });
    assert.equal(updateTable.status, 200);
    assert.equal(updateTable.data.data.capacity, 6);

    // TC-04: POST /api/reservations with Customer token -> 201 Created + double booking check -> 409
    const futureDate = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const bookingRes = await req('/reservations', {
      method: 'POST',
      token: customerToken,
      body: {
        tableId,
        date: futureDate,
        timeSlot: '18:00 - 19:30',
        guests: 4,
        specialRequests: 'Window seat please',
      },
    });
    assert.equal(bookingRes.status, 201);
    const reservationId = bookingRes.data.data._id;

    const doubleBooking = await req('/reservations', {
      method: 'POST',
      token: customerToken,
      body: {
        tableId,
        date: futureDate,
        timeSlot: '18:00 - 19:30',
        guests: 2,
      },
    });
    assert.equal(doubleBooking.status, 409);
    console.log('PASS TC-04: Create reservation (201) & prevent double-booking (409)');

    // Customer views own bookings -> 200
    const myBookings = await req('/reservations/my', { token: customerToken });
    assert.equal(myBookings.status, 200);
    assert.equal(myBookings.data.count, 1);

    // Check GET /api/tables exposes bookedSlots for active reservation
    const tablesDuringBooking = await req(`/tables?date=${futureDate}&timeSlot=18:00%20-%2019:30`);
    assert.equal(tablesDuringBooking.status, 200);
    assert.equal(tablesDuringBooking.data.data[0].isSlotBooked, true);
    assert.equal(tablesDuringBooking.data.data[0].bookedSlots.length, 1);
    assert.equal(tablesDuringBooking.data.data[0].bookedSlots[0].timeSlot, '18:00 - 19:30');

    // TC-05: PATCH /api/reservations/:id/status with Admin token -> 200 OK
    const confirmRes = await req(`/reservations/${reservationId}/status`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'Confirmed' },
    });
    assert.equal(confirmRes.status, 200);
    assert.equal(confirmRes.data.data.status, 'Confirmed');
    console.log('PASS TC-05: Admin updates booking status to Confirmed (200 OK)');

    // Admin marks reservation Completed -> table becomes available again
    const completeRes = await req(`/reservations/${reservationId}/status`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'Completed' },
    });
    assert.equal(completeRes.status, 200);
    const tablesAfterComplete = await req(`/tables?date=${futureDate}&timeSlot=18:00%20-%2019:30`);
    assert.equal(tablesAfterComplete.data.data[0].isSlotBooked, false);
    assert.equal(tablesAfterComplete.data.data[0].bookedSlots.length, 0);

    // Admin lists all reservations -> 200
    const allRes = await req('/reservations', { token: adminToken });
    assert.equal(allRes.status, 200);
    assert.equal(allRes.data.count, 1);

    // Unauthenticated request -> 401
    const unauth = await req('/reservations/my');
    assert.equal(unauth.status, 401);

    // Admin deletes reservation & table -> 200
    const delBooking = await req(`/reservations/${reservationId}`, {
      method: 'DELETE',
      token: adminToken,
    });
    assert.equal(delBooking.status, 200);

    const delTable = await req(`/tables/${tableId}`, {
      method: 'DELETE',
      token: adminToken,
    });
    assert.equal(delTable.status, 200);

    console.log('\nALL API TESTS PASSED SUCCESSFULLY!');
  } finally {
    server.close();
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

runTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
