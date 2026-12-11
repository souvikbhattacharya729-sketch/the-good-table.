import { Users, MapPin, CheckCircle2, Wrench, Clock, ArrowRight } from 'lucide-react';

export default function TableCard({ table, onReserve, selected }) {
  const isMaintenance = table.status === 'Maintenance';
  const isBookedForSlot = Boolean(table.isSlotBooked);
  const canBook = !isMaintenance && !isBookedForSlot;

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
            <Clock size={12} /> Reserved
          </span>
        ) : (
          <span className="status-badge status-available">
            <CheckCircle2 size={12} /> Available
          </span>
        )}
      </div>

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
              ? 'Booked for This Slot'
              : 'Reserve Table'}
          </span>
          {canBook && <ArrowRight size={15} />}
        </button>
      )}
    </div>
  );
}
