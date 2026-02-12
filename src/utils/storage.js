const STORAGE_KEY = 'vacation-planner-trips';

export function loadTrips() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveTrips(trips) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trips));
}

export function getTrip(id) {
  const trips = loadTrips();
  return trips.find((t) => t.id === id) || null;
}

export function addTrip(trip) {
  const trips = loadTrips();
  trips.push({ ...trip, id: crypto.randomUUID() });
  saveTrips(trips);
  return trips;
}

export function updateTrip(id, updates) {
  const trips = loadTrips();
  const idx = trips.findIndex((t) => t.id === id);
  if (idx !== -1) {
    trips[idx] = { ...trips[idx], ...updates };
    saveTrips(trips);
  }
  return trips;
}

export function deleteTrip(id) {
  const trips = loadTrips().filter((t) => t.id !== id);
  saveTrips(trips);
  return trips;
}
