import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Wrench, CheckCircle2, Edit3, RefreshCw, Clock, Check } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';

const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Rejected', 'Cancelled', 'Completed'];

export default function AdminDashboard() {
  const [tables, setTables] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [tableForm, setTableForm] = useState({
    tableNumber: '',
    capacity: 4,
    location: 'Main Hall',
    status: 'Available',
  });
  const [savingTable, setSavingTable] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [tablesRes, bookingsRes] = await Promise.all([
        axiosInstance.get('/tables'),
        axiosInstance.get('/reservations', {
          params: statusFilter ? { status: statusFilter } : {},
        }),
      ]);
      setTables(tablesRes.data.data || []);
      setReservations(bookingsRes.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const resetForm = () => {
    setEditingId(null);
    setTableForm({ tableNumber: '', capacity: 4, location: 'Main Hall', status: 'Available' });
  };

  const handleSaveTable = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSavingTable(true);
    try {
      const payload = {
        ...tableForm,
        capacity: Number(tableForm.capacity),
      };
      if (editingId) {
        await axiosInstance.put(`/tables/${editingId}`, payload);
        setSuccess(`Table ${payload.tableNumber} updated.`);
      } else {
        await axiosInstance.post('/tables', payload);
        setSuccess(`Table ${payload.tableNumber} added.`);
      }
      resetForm();
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save table.');
    } finally {
      setSavingTable(false);
    }
  };

  const handleEditTable = (table) => {
    setEditingId(table._id);
    setTableForm({
      tableNumber: table.tableNumber,
      capacity: table.capacity,
      location: table.location || 'Main Hall',
      status: table.status,
    });
  };

  const handleToggleTableStatus = async (table) => {
    const nextStatus = table.status === 'Available' ? 'Maintenance' : 'Available';
    try {
      await axiosInstance.put(`/tables/${table._id}`, { status: nextStatus });
      setSuccess(`Table ${table.tableNumber} marked as ${nextStatus}.`);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update table status.');
    }
  };

  const handleDeleteTable = async (table) => {
    try {
      await axiosInstance.delete(`/tables/${table._id}`);
      setSuccess(`Table ${table.tableNumber} deleted.`);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete table.');
    }
  };

  const handleStatusChange = async (reservationId, status) => {
    setError('');
    try {
      await axiosInstance.patch(`/reservations/${reservationId}/status`, { status });
      setSuccess(
        status === 'Completed'
          ? 'Reservation marked Completed — table slot is now available again.'
          : `Reservation updated to ${status}.`
      );
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update reservation status.');
    }
  };

  const handleDeleteReservation = async (reservationId) => {
    setError('');
    try {
      await axiosInstance.delete(`/reservations/${reservationId}`);
      setSuccess('Reservation removed.');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete reservation.');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Admin Management Panel</h1>
          <p className="muted">
            Manage restaurant tables, view booked time slots, and mark bookings completed to release
            tables.
          </p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={fetchData}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {success && (
        <div className="alert alert-success">
          <span>{success}</span>
          <button type="button" className="alert-close" onClick={() => setSuccess('')}>
            ×
          </button>
        </div>
      )}

      <section className="admin-section">
        <h2>{editingId ? 'Edit Table' : 'Add Restaurant Table'}</h2>
        <form onSubmit={handleSaveTable} className="inline-form">
          <input
            type="text"
            placeholder="Table # (e.g. T-07)"
            value={tableForm.tableNumber}
            onChange={(e) => setTableForm({ ...tableForm, tableNumber: e.target.value })}
            required
          />
          <input
            type="number"
            min={1}
            max={20}
            placeholder="Seats"
            value={tableForm.capacity}
            onChange={(e) => setTableForm({ ...tableForm, capacity: e.target.value })}
            required
          />
          <input
            type="text"
            placeholder="Location (Window, Patio...)"
            value={tableForm.location}
            onChange={(e) => setTableForm({ ...tableForm, location: e.target.value })}
          />
          <select
            value={tableForm.status}
            onChange={(e) => setTableForm({ ...tableForm, status: e.target.value })}
          >
            <option value="Available">Available</option>
            <option value="Maintenance">Maintenance</option>
          </select>
          <button type="submit" className="btn btn-primary" disabled={savingTable}>
            <Plus size={16} />
            {savingTable ? 'Saving...' : editingId ? 'Update Table' : 'Add Table'}
          </button>
          {editingId && (
            <button type="button" className="btn btn-outline" onClick={resetForm}>
              Cancel
            </button>
          )}
        </form>

        {loading ? (
          <div className="center-state">
            <div className="spinner" />
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Table</th>
                  <th>Capacity</th>
                  <th>Location</th>
                  <th>Status & Booked Slots</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tables.map((table) => {
                  const activeSlots = table.bookedSlots || [];
                  const isMaintenance = table.status === 'Maintenance';
                  const hasBookings = activeSlots.length > 0;

                  return (
                    <tr key={table._id}>
                      <td>
                        <strong>{table.tableNumber}</strong>
                      </td>
                      <td>{table.capacity} seats</td>
                      <td>{table.location || 'Main Hall'}</td>
                      <td>
                        <div className="admin-table-status">
                          {isMaintenance ? (
                            <span className="status-badge status-maintenance">Maintenance</span>
                          ) : hasBookings ? (
                            <span className="status-badge status-booked">
                              <Clock size={12} /> Booked ({activeSlots.length})
                            </span>
                          ) : (
                            <span className="status-badge status-available">Available</span>
                          )}

                          {!isMaintenance && hasBookings && (
                            <div className="admin-slot-list">
                              {activeSlots.map((slot) => (
                                <div key={slot.reservationId} className="admin-slot-item">
                                  <span>
                                    {slot.date} · <strong>{slot.timeSlot}</strong> ({slot.status})
                                  </span>
                                  <button
                                    type="button"
                                    className="btn btn-outline btn-xs"
                                    title="Mark booking completed so table becomes available"
                                    onClick={() =>
                                      handleStatusChange(slot.reservationId, 'Completed')
                                    }
                                  >
                                    <Check size={12} /> Complete
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="action-cell">
                        <button
                          type="button"
                          className="btn btn-outline btn-xs"
                          onClick={() => handleEditTable(table)}
                        >
                          <Edit3 size={13} /> Edit
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-xs"
                          onClick={() => handleToggleTableStatus(table)}
                        >
                          {table.status === 'Available' ? (
                            <>
                              <Wrench size={13} /> Maintenance
                            </>
                          ) : (
                            <>
                              <CheckCircle2 size={13} /> Activate
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-xs"
                          onClick={() => handleDeleteTable(table)}
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="admin-section">
        <div className="section-header">
          <h2>All Reservations ({reservations.length})</h2>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {reservations.length === 0 ? (
          <div className="empty-state">
            <p>No reservations found for the selected filter.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Table</th>
                  <th>Date & Slot</th>
                  <th>Guests</th>
                  <th>Status</th>
                  <th>Manage</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map((r) => (
                  <tr key={r._id}>
                    <td>
                      <strong>{r.userId?.name || 'Unknown'}</strong>
                      <div className="muted-small">{r.userId?.email}</div>
                    </td>
                    <td>{r.tableId?.tableNumber || 'Deleted'}</td>
                    <td>
                      <div>{r.date}</div>
                      <div className="muted-small">{r.timeSlot}</div>
                    </td>
                    <td>{r.guests}</td>
                    <td>
                      <span className={`status-badge status-${r.status.toLowerCase()}`}>
                        {r.status}
                      </span>
                    </td>
                    <td className="action-cell">
                      <select
                        aria-label="Update status"
                        value={r.status}
                        onChange={(e) => handleStatusChange(r._id, e.target.value)}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                      {['Pending', 'Confirmed'].includes(r.status) && (
                        <button
                          type="button"
                          className="btn btn-outline btn-xs"
                          onClick={() => handleStatusChange(r._id, 'Completed')}
                        >
                          <Check size={12} /> Complete
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn-danger btn-xs"
                        onClick={() => handleDeleteReservation(r._id)}
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
