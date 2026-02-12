import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { loadTrips, deleteTrip } from '../utils/storage';

export default function TripList() {
  const [trips, setTrips] = useState([]);

  useEffect(() => {
    setTrips(loadTrips());
  }, []);

  function handleDelete(e, id) {
    e.preventDefault();
    e.stopPropagation();
    if (confirm('Delete this trip?')) {
      setTrips(deleteTrip(id));
    }
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  function getTripStatus(trip) {
    const today = new Date().toISOString().split('T')[0];
    if (trip.endDate < today) return { label: 'Completed', className: 'status-completed' };
    if (trip.startDate <= today) return { label: 'In Progress', className: 'status-active' };
    return { label: 'Upcoming', className: 'status-upcoming' };
  }

  return (
    <div className="trip-list">
      <div className="page-header">
        <h1>My Trips</h1>
        <Link to="/new" className="btn btn-primary">+ Add Trip</Link>
      </div>

      {trips.length === 0 ? (
        <div className="empty-state">
          <p>No trips planned yet!</p>
          <p>Click "Add Trip" to start planning your next adventure.</p>
        </div>
      ) : (
        <div className="trip-grid">
          {trips.map((trip) => {
            const status = getTripStatus(trip);
            return (
              <Link to={`/trip/${trip.id}`} key={trip.id} className="trip-card">
                <div className="trip-card-header">
                  <h2>{trip.name}</h2>
                  <span className={`status-badge ${status.className}`}>{status.label}</span>
                </div>
                <p className="trip-destination">{trip.destination}</p>
                <p className="trip-dates">
                  {formatDate(trip.startDate)} &mdash; {formatDate(trip.endDate)}
                </p>
                {trip.notes && <p className="trip-notes">{trip.notes}</p>}
                <button className="btn btn-danger btn-sm" onClick={(e) => handleDelete(e, trip.id)}>
                  Delete
                </button>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
