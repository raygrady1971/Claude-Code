import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getTrip, updateTrip } from '../utils/storage';
import Itinerary from './Itinerary';
import PackingList from './PackingList';
import Budget from './Budget';
import Weather from './Weather';
import GoogleCalendarImport from './GoogleCalendarImport';

const TABS = ['Itinerary', 'Packing', 'Budget', 'Weather'];

export default function TripDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [activeTab, setActiveTab] = useState('Itinerary');

  useEffect(() => {
    const t = getTrip(id);
    if (!t) {
      navigate('/');
      return;
    }
    setTrip(t);
  }, [id, navigate]);

  function handleUpdate(updates) {
    updateTrip(id, updates);
    setTrip({ ...trip, ...updates });
  }

  if (!trip) return null;

  function formatDate(dateStr) {
    if (!dateStr) return '';
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }

  return (
    <div className="trip-detail">
      <div className="detail-header">
        <Link to="/" className="back-link">&larr; All Trips</Link>
        <div className="detail-title-row">
          <div>
            <h1>{trip.name}</h1>
            <p className="trip-destination">{trip.destination}</p>
            <p className="trip-dates">{formatDate(trip.startDate)} &mdash; {formatDate(trip.endDate)}</p>
          </div>
          <Link to={`/edit/${id}`} className="btn">Edit Trip</Link>
        </div>
      </div>

      <div className="tabs">
        {TABS.map((tab) => (
          <button
            key={tab}
            className={`tab ${activeTab === tab ? 'tab-active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="tab-content">
        {activeTab === 'Itinerary' && (
          <>
            <Itinerary trip={trip} onUpdate={handleUpdate} />
            <GoogleCalendarImport trip={trip} onUpdate={handleUpdate} />
          </>
        )}
        {activeTab === 'Packing' && <PackingList trip={trip} onUpdate={handleUpdate} />}
        {activeTab === 'Budget' && <Budget trip={trip} onUpdate={handleUpdate} />}
        {activeTab === 'Weather' && <Weather trip={trip} onUpdate={handleUpdate} />}
      </div>
    </div>
  );
}
