import { useEffect, useState } from 'react';
import { Calendar, Clock, Users, XCircle, RefreshCw } from 'lucide-react';
import axiosInstance from '../api/axiosInstance';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchMyBookings = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosInstance.get('/reservations/my');
      setBookings(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your reservations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyBookings();
  }, []);

  const handleCancel = async (id) => {
    setUpdatingId(id);
    setError('');
    try {
      const res = await axiosInstance.patch(`/reservations/${id}/status`, { status: 'Cancelled' });
      setBookings((prev) => prev.map((b) => (b._id === id ? res.data.data : b)));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel reservation.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>My Reservations</h1>
          <p className="muted">Track your table booking status or cancel upcoming reservations.</p>
        </div>
        <button type="button" className="btn btn-outline btn-sm" onClick={fetchMyBookings}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="center-state">
          <div className="spinner" />
          <p>Loading your bookings...</p>
        </div>
      ) : bookings.length === 0 ? (
        <div className="empty-state">
          <p>You have not made any table reservations yet.</p>
        </div>
      ) : (
        <div className="booking-list">
          {bookings.map((booking) => {
            const canCancel = ['Pending', 'Confirmed'].includes(booking.status);
            return (
              <div key={booking._id} className="booking-card">
                <div className="booking-main">
                  <div className="booking-title-row">
                    <h3>
                      Table {booking.tableId?.tableNumber || 'N/A'}{' '}
                      <span className="muted-inline">({booking.tableId?.location || 'Dining'})</span>
                    </h3>
                    <span className={`status-badge status-${booking.status.toLowerCase()}`}>
                      {booking.status}
                    </span>
                  </div>

                  <div className="booking-details">
                    <span>
                      <Calendar size={14} /> {booking.date}
                    </span>
                    <span>
                      <Clock size={14} /> {booking.timeSlot}
                    </span>
                    <span>
                      <Users size={14} /> {booking.guests} Guests
                    </span>
                  </div>

                  {booking.specialRequests && (
                    <p className="booking-note">Note: {booking.specialRequests}</p>
                  )}
                </div>

                {canCancel && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    disabled={updatingId === booking._id}
                    onClick={() => handleCancel(booking._id)}
                  >
                    <XCircle size={15} />
                    {updatingId === booking._id ? 'Cancelling...' : 'Cancel Booking'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
