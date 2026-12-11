import { useState } from 'react';
import { Calendar, Clock, Users, MessageSquare, X } from 'lucide-react';

export const TIME_SLOTS = [
  '12:00 - 13:30',
  '13:30 - 15:00',
  '18:00 - 19:30',
  '19:30 - 21:00',
  '21:00 - 22:30',
];

export default function BookingForm({
  table,
  initialDate,
  initialTimeSlot,
  onSubmit,
  onCancel,
  submitting,
  error,
}) {
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(initialDate || today);
  const [timeSlot, setTimeSlot] = useState(initialTimeSlot || TIME_SLOTS[2]);
  const [guests, setGuests] = useState(Math.min(2, table.capacity));
  const [specialRequests, setSpecialRequests] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      tableId: table._id,
      date,
      timeSlot,
      guests: Number(guests),
      specialRequests,
    });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <h2>Reserve Table {table.tableNumber}</h2>
            <p className="muted">
              {table.location} · Up to {table.capacity} guests
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onCancel} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-group">
            <label>
              <Calendar size={14} /> Date
            </label>
            <input
              type="date"
              min={today}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>
              <Clock size={14} /> Time Slot
            </label>
            <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} required>
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>
              <Users size={14} /> Number of Guests (Max {table.capacity})
            </label>
            <input
              type="number"
              min={1}
              max={table.capacity}
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>
              <MessageSquare size={14} /> Special Requests (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="Birthday table, high chair, allergy note..."
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              maxLength={300}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-outline" onClick={onCancel} disabled={submitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Confirming...' : 'Confirm Reservation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
