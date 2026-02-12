import { useState, useEffect } from 'react';
import { getCoordinates, getForecast, getWeatherLabel, getWeatherEmoji, getPackingSuggestions } from '../utils/weather';

export default function Weather({ trip, onUpdate }) {
  const destination = trip?.destination;
  const [forecast, setForecast] = useState(null);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!destination) return;

    let cancelled = false;
    setLoading(true);
    setError('');

    (async () => {
      try {
        const coords = await getCoordinates(destination);
        if (cancelled) return;
        setLocation(coords);

        const daily = await getForecast(coords.latitude, coords.longitude);
        if (cancelled) return;
        setForecast(daily);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => { cancelled = true; };
  }, [destination]);

  if (!destination) {
    return <div className="weather"><h2>Weather</h2><p>Add a destination to see the forecast.</p></div>;
  }

  if (loading) {
    return <div className="weather"><h2>Weather</h2><p>Loading forecast...</p></div>;
  }

  if (error) {
    return <div className="weather"><h2>Weather</h2><p className="form-error">{error}</p></div>;
  }

  if (!forecast) return null;

  function formatDay(dateStr) {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  }

  const suggestions = getPackingSuggestions(forecast);
  const packingList = trip.packingList || [];
  const packedTexts = new Set(packingList.map((item) => item.text.toLowerCase()));

  function handleAddItem(text) {
    const newItem = { id: crypto.randomUUID(), text, packed: false };
    onUpdate({ packingList: [...packingList, newItem] });
  }

  return (
    <div className="weather">
      <h2>Weather</h2>
      <p className="weather-location">
        7-day forecast for {location.name}, {location.country}
      </p>
      <div className="forecast-grid">
        {forecast.time.map((date, i) => (
          <div key={date} className="forecast-card">
            <div className="forecast-day">{formatDay(date)}</div>
            <div className="forecast-emoji">{getWeatherEmoji(forecast.weathercode[i])}</div>
            <div className="forecast-label">{getWeatherLabel(forecast.weathercode[i])}</div>
            <div className="forecast-temps">
              <span className="temp-high">{Math.round(forecast.temperature_2m_max[i])}&deg;F</span>
              <span className="temp-low">{Math.round(forecast.temperature_2m_min[i])}&deg;F</span>
            </div>
          </div>
        ))}
      </div>

      {suggestions.length > 0 && (
        <div className="packing-suggestions">
          <h3>Packing Suggestions</h3>
          <p className="suggestions-hint">Based on the forecast, consider packing:</p>
          <ul className="suggestions-list">
            {suggestions.map((item) => {
              const alreadyAdded = packedTexts.has(item.toLowerCase());
              return (
                <li key={item} className="suggestion-item">
                  <span>{item}</span>
                  <button
                    className="btn btn-sm btn-primary"
                    disabled={alreadyAdded}
                    onClick={() => handleAddItem(item)}
                  >
                    {alreadyAdded ? 'Added' : 'Add'}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
