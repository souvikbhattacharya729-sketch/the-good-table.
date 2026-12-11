import { Users, MapPin, CheckCircle2, Wrench, Clock, ArrowRight } from 'lucide-react';

export default function TableCard({ table, selectedDate, selectedTimeSlot, onReserve, selected }) {
  const isMaintenance = table.status === 'Maintenance';
  const isBookedForSlot = Boolean(table.isSlotBooked);
  const canBook = !isMaintenance && !isBookedForSlot;
  const activeTimeText = table.bookedTimeSlot || selectedTimeSlot;

  const bookedOnSelectedDate = (table.bookedSlots || []).filter(
    (slot) => !selectedDate || slot.date === selectedDate
  );

  return (
    <div
      className={`table-card ${selected ? 'table-card-selected' : ''} ${
        !canBook ? 'table-card-muted' : ''
      }`}
    >
      <div className="table-card-header">
        <div>
          <span className="table-eyebrow">{table.location || 'Main Hall'}</span>
          <h3 className="table-number">Table {table.tableNumber}</h3>
          <div className="table-meta">
            <span>
              <Users size={14} /> Seats up to {table.capacity} guests
            </span>
            <span>
              <MapPin size={14} /> {table.location || 'Main Hall'}
            </span>
          </div>
        </div>

        {isMaintenance ? (
          <span className="status-badge status-maintenance">
            <Wrench size={12} /> Maintenance
          </span>
        ) : isBookedForSlot ? (
          <span className="status-badge status-booked">
            <Clock size={12} /> Booked ({activeTimeText})
          </span>
        ) : (
          <span className="status-badge status-available">
            <CheckCircle2 size={12} /> Available
          </span>
        )}
      </div>

      {bookedOnSelectedDate.length > 0 && !isMaintenance && (
        <div className="table-booked-slots">
          <span className="booked-slots-label">
            Booked {selectedDate ? `on ${selectedDate}` : 'slots'}:
          </span>
          <div className="booked-slots-list">
            {bookedOnSelectedDate.map((slot) => (
              <span key={slot.reservationId} className="booked-slot-pill">
                <Clock size={11} /> {slot.timeSlot}
              </span>
            ))}
          </div>
        </div>
      )}

      {onReserve && (
        <button
          type="button"
          className={`btn ${canBook ? 'btn-terracotta' : 'btn-disabled'} btn-full`}
          disabled={!canBook}
          onClick={() => onReserve(table)}
        >
          <span>
            {isMaintenance
              ? 'Unavailable (Maintenance)'
              : isBookedForSlot
              ? `Booked (${activeTimeText})`
              : 'Reserve Table'}
          </span>
          {canBook && <ArrowRight size={15} />}
        </button>
      )}
    </div>
  );
}
