import { GOOGLE_CLIENT_ID } from './config';

const SCOPES = 'https://www.googleapis.com/auth/calendar.readonly';
const DISCOVERY_DOC = 'https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest';

let tokenClient = null;
let gapiInitialized = false;

function loadGapi() {
  return new Promise((resolve, reject) => {
    if (gapiInitialized) {
      resolve();
      return;
    }
    const check = () => {
      if (window.gapi) {
        window.gapi.load('client', async () => {
          try {
            await window.gapi.client.init({ discoveryDocs: [DISCOVERY_DOC] });
            gapiInitialized = true;
            resolve();
          } catch (err) {
            reject(err);
          }
        });
      } else {
        setTimeout(check, 100);
      }
    };
    check();
  });
}

export function initGoogleAuth() {
  return new Promise((resolve, reject) => {
    const check = () => {
      if (window.google?.accounts?.oauth2) {
        tokenClient = window.google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENT_ID,
          scope: SCOPES,
          callback: () => {},
        });
        resolve();
      } else {
        setTimeout(check, 100);
      }
    };
    check();
  });
}

export function signIn() {
  return new Promise(async (resolve, reject) => {
    try {
      await loadGapi();
      await initGoogleAuth();
      tokenClient.callback = (response) => {
        if (response.error) {
          reject(response);
          return;
        }
        resolve(response);
      };
      tokenClient.requestAccessToken({ prompt: 'consent' });
    } catch (err) {
      reject(err);
    }
  });
}

export async function fetchCalendarEvents(startDate, endDate) {
  const response = await window.gapi.client.calendar.events.list({
    calendarId: 'primary',
    timeMin: new Date(startDate + 'T00:00:00').toISOString(),
    timeMax: new Date(endDate + 'T23:59:59').toISOString(),
    singleEvents: true,
    orderBy: 'startTime',
    maxResults: 250,
  });
  return response.result.items || [];
}

export function mapEventsToItinerary(events, existingItinerary) {
  const itinerary = {};
  for (const key of Object.keys(existingItinerary || {})) {
    itinerary[key] = [...existingItinerary[key]];
  }

  for (const event of events) {
    const start = event.start?.dateTime || event.start?.date;
    if (!start) continue;

    const day = start.slice(0, 10);
    let time = '';
    if (event.start?.dateTime) {
      time = new Date(event.start.dateTime).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
      });
    }

    const text = time ? `${time} — ${event.summary}` : event.summary;

    if (!itinerary[day]) itinerary[day] = [];

    const isDuplicate = itinerary[day].some((a) => a.text === text);
    if (!isDuplicate) {
      itinerary[day].push({
        id: crypto.randomUUID(),
        text,
        time,
      });
    }
  }

  return itinerary;
}
