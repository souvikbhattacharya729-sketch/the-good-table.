import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  Calendar,
  Clock,
  Minus,
  Plus,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import axiosInstance from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';
import TableCard from '../components/TableCard';
import BookingForm, { TIME_SLOTS } from '../components/BookingForm';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];

  const [tables, setTables] = useState([]);
  const [date, setDate] = useState(today);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[2]);
  const [guests, setGuests] = useState(2);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [selectedTable, setSelectedTable] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  const fetchTables = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await axiosInstance.get('/tables', {
        params: { date, timeSlot },
      });
      setTables(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load restaurant tables.');
    } finally {
      setLoading(false);
    }
  }, [date, timeSlot]);

  useEffect(() => {
    fetchTables();
  }, [fetchTables]);

  const handleReserveClick = (table) => {
    if (!user) {
      navigate('/login');
      return;
    }
    setBookingError('');
    setSelectedTable(table);
  };

  const handleCreateReservation = async (payload) => {
    setBookingError('');
    setSubmitting(true);
    try {
      const res = await axiosInstance.post('/reservations', payload);
      setSuccess(
        `Reservation submitted for Table ${selectedTable.tableNumber} on ${payload.date} (${payload.timeSlot}) — Status: ${res.data.data.status}`
      );
      setSelectedTable(null);
      fetchTables();
    } catch (err) {
      setBookingError(err.response?.data?.message || 'Could not complete reservation.');
    } finally {
      setSubmitting(false);
    }
  };

  const scrollToTables = () => {
    document.getElementById('find-table')?.scrollIntoView({ behavior: 'smooth' });
  };

  const filteredTables = tables.filter((t) => t.capacity >= Number(guests || 1));

  return (
    <div className="editorial-page">
      {/* Editorial Hero */}
      <section className="hero-section">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="eyebrow-row">
              <span className="eyebrow-line" />
              <span className="eyebrow-text">A LITTLE PLACE WITH A LOT OF HEART</span>
            </div>

            <h1 className="hero-title">
              A good meal
              <br />
              starts with <em className="hero-accent">a</em>
              <br />
              <em className="hero-accent">seat.</em>
            </h1>

            <p className="hero-subtitle">
              Seasonal plates, a well-poured glass, and the kind of evening you wish would last a
              little longer.
            </p>

            <div className="hero-actions">
              <button type="button" onClick={scrollToTables} className="btn btn-dark btn-lg">
                <span>Find your table</span>
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                onClick={() => (user ? navigate('/my-bookings') : scrollToTables())}
                className="btn-ghost-link"
              >
                <span>{user ? 'View my bookings' : 'Get to know us'}</span>
                <ArrowDown size={15} />
              </button>
            </div>

            <div className="hero-social-proof">
              <div className="avatar-stack">
                <span className="avatar-dot av-sand">J</span>
                <span className="avatar-dot av-sage">M</span>
                <span className="avatar-dot av-terra">A</span>
              </div>
              <div>
                <div className="proof-title">Made for moments together</div>
                <div className="proof-sub">Your neighborhood table since 2018</div>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-photo-frame">
              {!imgFailed ? (
                <img
                  src={HERO_IMAGE}
                  alt="Warm candlelit dining table"
                  className="hero-photo"
                  onError={() => setImgFailed(true)}
                />
              ) : (
                <div className="hero-photo-fallback" />
              )}

              <div className="seal-badge">
                <span>GOOD FOOD</span>
                <span>✦</span>
                <span>GOOD MOOD</span>
              </div>

              <div className="floating-note-card">
                <span className="floating-note-icon">
                  <Sparkles size={15} />
                </span>
                <div>
                  <div className="floating-note-title">Fresh every day</div>
                  <div className="floating-note-sub">From farms we know</div>
                </div>
              </div>
            </div>
            <div className="photo-caption">• A table worth gathering around</div>
          </div>
        </div>
      </section>

      {/* Search / Plan Your Visit Bar */}
      <section id="find-table" className="visit-section">
        <div className="visit-bar">
          <div className="visit-bar-title">
            <span className="eyebrow-text">PLAN YOUR VISIT</span>
            <h2>Find a table</h2>
          </div>

          <div className="visit-controls">
            <div className="visit-field">
              <label>
                <Calendar size={13} /> Date
              </label>
              <input
                type="date"
                min={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div className="visit-field">
              <label>
                <Clock size={13} /> Time Slot
              </label>
              <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
                {TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            <div className="visit-field">
              <label>Guests</label>
              <div className="stepper">
                <button
                  type="button"
                  aria-label="Decrease guests"
                  onClick={() => setGuests((g) => Math.max(1, g - 1))}
                >
                  <Minus size={14} />
                </button>
                <span>{guests}</span>
                <button
                  type="button"
                  aria-label="Increase guests"
                  onClick={() => setGuests((g) => Math.min(12, g + 1))}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>

            <button type="button" className="btn btn-terracotta btn-lg" onClick={fetchTables}>
              <span>Search tables</span>
              <ArrowRight size={16} />
            </button>
          </div>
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

        <div className="tables-section-header">
          <div>
            <h3>Available Seating ({filteredTables.length})</h3>
            <p className="muted">
              Showing tables for {guests} {guests === 1 ? 'guest' : 'guests'} on {date} ·{' '}
              {timeSlot}
            </p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={fetchTables}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {loading ? (
          <div className="center-state">
            <div className="spinner" />
            <p>Checking live table availability...</p>
          </div>
        ) : filteredTables.length === 0 ? (
          <div className="empty-state">
            <p>No tables match a party of {guests}. Try adjusting the guest count.</p>
          </div>
        ) : (
          <div className="card-grid">
            {filteredTables.map((table) => (
              <TableCard
                key={table._id}
                table={table}
                selectedDate={date}
                selectedTimeSlot={timeSlot}
                onReserve={handleReserveClick}
              />
            ))}
          </div>
        )}
      </section>

      {selectedTable && (
        <BookingForm
          table={selectedTable}
          initialDate={date}
          initialTimeSlot={timeSlot}
          onSubmit={handleCreateReservation}
          onCancel={() => setSelectedTable(null)}
          submitting={submitting}
          error={bookingError}
        />
      )}
    </div>
  );
}
