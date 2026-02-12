import { useState } from 'react';
import { signIn, fetchCalendarEvents, mapEventsToItinerary } from '../utils/google-calendar';
import { GOOGLE_CLIENT_ID } from '../utils/config';

export default function GoogleCalendarImport({ trip, onUpdate }) {
  const [status, setStatus] = useState('idle'); // idle | signed-in | loading | preview | error
  const [events, setEvents] = useState([]);
  const [error, setError] = useState('');

  const notConfigured = !GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID === 'YOUR_CLIENT_ID_HERE';

  async function handleSignIn() {
    setError('');
    setStatus('loading');
    try {
      await signIn();
      setStatus('signed-in');
    } catch (err) {
      setError('Google sign-in failed. Check your Client ID and try again.');
      setStatus('error');
    }
  }

  async function handleFetchEvents() {
    setError('');
    setStatus('loading');
    try {
      const items = await fetchCalendarEvents(trip.startDate, trip.endDate);
      setEvents(items);
      setStatus('preview');
    } catch (err) {
      setError('Failed to fetch calendar events.');
      setStatus('error');
    }
  }

  function handleImport() {
    const merged = mapEventsToItinerary(events, trip.itinerary);
    onUpdate({ itinerary: merged });
    setStatus('idle');
    setEvents([]);
  }

  function formatEventTime(event) {
    const start = event.start?.dateTime || event.start?.date;
    if (!start) return '';
    if (event.start?.dateTime) {
      return new Date(start).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    }
    return new Date(start + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  }

  if (notConfigured) {
    return (
      <div className="gcal-import">
        <p className="gcal-hint">
          To import from Google Calendar, add your OAuth Client ID in{' '}
          <code>src/utils/config.js</code>.
        </p>
      </div>
    );
  }

  return (
    <div className="gcal-import">
      {error && <p className="gcal-error">{error}</p>}

      {status === 'idle' && (
        <button className="btn btn-sm" onClick={handleSignIn}>
          Import from Google Calendar
        </button>
      )}

      {status === 'loading' && <p className="gcal-loading">Loading...</p>}

      {status === 'signed-in' && (
        <button className="btn btn-sm btn-primary" onClick={handleFetchEvents}>
          Fetch Calendar Events
        </button>
      )}

      {status === 'preview' && (
        <div className="gcal-preview">
          <h4>Google Calendar Events ({events.length})</h4>
          {events.length === 0 ? (
            <p>No events found for this trip's date range.</p>
          ) : (
            <>
              <ul className="gcal-event-list">
                {events.map((ev) => (
                  <li key={ev.id}>
                    <span className="gcal-event-time">{formatEventTime(ev)}</span>
                    <span>{ev.summary || '(No title)'}</span>
                  </li>
                ))}
              </ul>
              <div className="gcal-actions">
                <button className="btn btn-sm btn-primary" onClick={handleImport}>
                  Import {events.length} event{events.length !== 1 ? 's' : ''}
                </button>
                <button className="btn btn-sm" onClick={() => { setStatus('idle'); setEvents([]); }}>
                  Cancel
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {status === 'error' && (
        <button className="btn btn-sm" onClick={handleSignIn}>
          Try Again
        </button>
      )}
    </div>
  );
}
