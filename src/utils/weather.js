const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export async function getCoordinates(destination) {
  const res = await fetch(`${GEO_URL}?name=${encodeURIComponent(destination)}&count=1`);
  const data = await res.json();
  if (data.results && data.results.length > 0) {
    const { latitude, longitude, name, country } = data.results[0];
    return { latitude, longitude, name, country };
  }
  // Retry with just the city name (before the comma)
  const city = destination.split(',')[0].trim();
  if (city !== destination) {
    const res2 = await fetch(`${GEO_URL}?name=${encodeURIComponent(city)}&count=1`);
    const data2 = await res2.json();
    if (data2.results && data2.results.length > 0) {
      const { latitude, longitude, name, country } = data2.results[0];
      return { latitude, longitude, name, country };
    }
  }
  throw new Error(`Could not find location: ${destination}`);
}

export async function getForecast(latitude, longitude) {
  const res = await fetch(
    `${FORECAST_URL}?latitude=${latitude}&longitude=${longitude}` +
    `&daily=temperature_2m_max,temperature_2m_min,weathercode` +
    `&temperature_unit=fahrenheit&timezone=auto&forecast_days=7`
  );
  const data = await res.json();
  return data.daily;
}

export function getWeatherLabel(code) {
  const labels = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Foggy',
    48: 'Rime fog',
    51: 'Light drizzle',
    53: 'Drizzle',
    55: 'Dense drizzle',
    61: 'Light rain',
    63: 'Rain',
    65: 'Heavy rain',
    71: 'Light snow',
    73: 'Snow',
    75: 'Heavy snow',
    80: 'Light showers',
    81: 'Showers',
    82: 'Heavy showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm w/ hail',
    99: 'Thunderstorm w/ heavy hail',
  };
  return labels[code] || 'Unknown';
}

export function getWeatherEmoji(code) {
  if (code === 0) return '\u2600\uFE0F';
  if (code <= 2) return '\u26C5';
  if (code === 3) return '\u2601\uFE0F';
  if (code <= 48) return '\uD83C\uDF2B\uFE0F';
  if (code <= 55) return '\uD83C\uDF26\uFE0F';
  if (code <= 65) return '\uD83C\uDF27\uFE0F';
  if (code <= 75) return '\u2744\uFE0F';
  if (code <= 82) return '\uD83C\uDF26\uFE0F';
  return '\u26C8\uFE0F';
}

export function getPackingSuggestions(forecast) {
  if (!forecast || !forecast.weathercode) return [];

  const suggestions = new Set();

  for (const code of forecast.weathercode) {
    // Rain (codes 51–65, 80–82)
    if ((code >= 51 && code <= 65) || (code >= 80 && code <= 82)) {
      suggestions.add('Umbrella');
      suggestions.add('Rain jacket');
    }
    // Snow (codes 71–75)
    if (code >= 71 && code <= 75) {
      suggestions.add('Winter coat');
      suggestions.add('Gloves');
      suggestions.add('Warm hat');
      suggestions.add('Snow boots');
    }
    // Thunderstorms (codes 95–99)
    if (code >= 95 && code <= 99) {
      suggestions.add('Umbrella');
      suggestions.add('Rain jacket');
    }
    // Fog (codes 45, 48)
    if (code === 45 || code === 48) {
      suggestions.add('Light jacket');
    }
    // Sunny/Clear (codes 0–2)
    if (code >= 0 && code <= 2) {
      suggestions.add('Sunscreen');
      suggestions.add('Sunglasses');
      suggestions.add('Hat');
    }
  }

  // Temperature-based suggestions
  if (forecast.temperature_2m_min) {
    for (const temp of forecast.temperature_2m_min) {
      if (temp < 45) {
        suggestions.add('Warm layers');
        suggestions.add('Jacket');
        break;
      }
    }
  }

  if (forecast.temperature_2m_max) {
    for (const temp of forecast.temperature_2m_max) {
      if (temp > 85) {
        suggestions.add('Shorts');
        suggestions.add('Light clothing');
        suggestions.add('Water bottle');
        break;
      }
    }
  }

  return [...suggestions];
}
