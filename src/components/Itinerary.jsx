import { useState } from 'react';

export default function Itinerary({ trip, onUpdate }) {
  const [newActivity, setNewActivity] = useState({});

  function getDays() {
    const days = [];
    const start = new Date(trip.startDate + 'T00:00:00');
    const end = new Date(trip.endDate + 'T00:00:00');
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      days.push(d.toISOString().split('T')[0]);
    }
    return days;
  }

  function handleAdd(day) {
    const text = (newActivity[day] || '').trim();
    if (!text) return;

    const itinerary = { ...trip.itinerary };
    if (!itinerary[day]) itinerary[day] = [];
    itinerary[day] = [...itinerary[day], { id: crypto.randomUUID(), text, time: '' }];

    onUpdate({ itinerary });
    setNewActivity({ ...newActivity, [day]: '' });
  }

  function handleRemove(day, activityId) {
    const itinerary = { ...trip.itinerary };
    itinerary[day] = itinerary[day].filter((a) => a.id !== activityId);
    onUpdate({ itinerary });
  }

  function formatDay(dateStr) {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    });
  }

  const days = getDays();

  return (
    <div className="itinerary">
      <h2>Itinerary</h2>
      {days.length === 0 && <p>Set trip dates to see your itinerary.</p>}
      {days.map((day) => (
        <div key={day} className="itinerary-day">
          <h3>{formatDay(day)}</h3>
          <ul>
            {(trip.itinerary?.[day] || []).map((activity) => (
              <li key={activity.id}>
                <span>{activity.text}</span>
                <button className="btn btn-sm btn-danger" onClick={() => handleRemove(day, activity.id)}>
                  x
                </button>
              </li>
            ))}
          </ul>
          <div className="add-row">
            <input
              placeholder="Add an activity..."
              value={newActivity[day] || ''}
              onChange={(e) => setNewActivity({ ...newActivity, [day]: e.target.value })}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAdd(day))}
            />
            <button className="btn btn-sm btn-primary" onClick={() => handleAdd(day)}>Add</button>
          </div>
        </div>
      ))}
    </div>
  );
}
