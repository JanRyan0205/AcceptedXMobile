import AsyncStorage from "@react-native-async-storage/async-storage";

// Import dummy data (works if resolveJsonModule is enabled; otherwise use require below)
import seeded from "@/mockData/calendarEvents.json";
// const seeded: any[] = require("../mockData/calendarEvents.json"); // alternative

export type Event = {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime?: string;
  color: string;
  attendees?: number;
  createdBy?: string;
  description?: string;

  // reschedule request fields...
  requestedDate?: string;
  requestedStartTime?: string;
  requestedEndTime?: string;
  rescheduleStatus?: "pending" | "approved" | "rejected";
  rescheduleReason?: string;
  rescheduleRequestDate?: string;
  originalDate?: string;
  originalStartTime?: string;
  originalEndTime?: string;

  // optional history-friendly fields
  meetingUrl?: string;      // Zoom/Meet link
  recordingUrl?: string;    // recording link
  notes?: string;           // counselor/mentor notes summary
  studentNotes?: string;    // personal notes
  followUps?: string[];     // action items
  attendanceStatus?: "attended" | "missed" | "cancelled";
  rating?: number;          // 1-5
};

const STORAGE_KEY = "calendar_events_v1";

function normalize(e: any): Event {
  return {
    id: String(e.id ?? Date.now()),
    title: String(e.title ?? "Untitled"),
    date: String(e.date),
    startTime: String(e.startTime ?? "09:00"),
    endTime: e.endTime ? String(e.endTime) : undefined,
    color: String(e.color ?? "#4f46e5"),
    attendees: typeof e.attendees === "number" ? e.attendees : undefined,
    createdBy: e.createdBy,
    description: e.description,
    requestedDate: e.requestedDate,
    requestedStartTime: e.requestedStartTime,
    requestedEndTime: e.requestedEndTime,
    rescheduleStatus: e.rescheduleStatus,
    rescheduleReason: e.rescheduleReason,
    rescheduleRequestDate: e.rescheduleRequestDate,
    originalDate: e.originalDate,
    originalStartTime: e.originalStartTime,
    originalEndTime: e.originalEndTime,
    // NEW: history/info fields
    meetingUrl: e.meetingUrl,
    recordingUrl: e.recordingUrl,
    notes: e.notes,
    studentNotes: e.studentNotes,
    followUps: Array.isArray(e.followUps) ? e.followUps : undefined,
    attendanceStatus: e.attendanceStatus,
    rating: typeof e.rating === "number" ? e.rating : undefined,
  };
}

async function seedFromJson(): Promise<Event[]> {
  // Support both formats: [{...}] or { events: [...] }
  const list: any[] = Array.isArray(seeded)
    ? seeded
    : Array.isArray((seeded as any).events)
      ? (seeded as any).events
      : [];
  const events = list.map(normalize);
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  return events;
}

async function getEvents(): Promise<Event[]> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return await seedFromJson();
  }
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed.map(normalize);
    return await seedFromJson();
  } catch {
    return await seedFromJson();
  }
}

async function addEvent(event: Omit<Event, "id">): Promise<Event> {
  const all = await getEvents();
  const newEvent: Event = { ...event, id: Date.now().toString() };
  const next = [...all, newEvent];
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return newEvent;
}

async function updateEvent(id: string, updates: Partial<Event>): Promise<void> {
  const all = await getEvents();
  const next = all.map((e) => (e.id === id ? { ...e, ...updates } as Event : e));
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

async function clear(): Promise<void> {
  await AsyncStorage.removeItem(STORAGE_KEY);
}

async function cancelReschedule(id: string): Promise<void> {
  const all = await getEvents();
  const next = all.map((e) => {
    if (e.id !== id) return e;
    // drop request-related fields; keep original schedule
    const {
      requestedDate,
      requestedStartTime,
      requestedEndTime,
      rescheduleStatus,
      rescheduleReason,
      rescheduleRequestDate,
      ...rest
    } = e as any;
    return { ...(rest as Event) };
  });
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

async function ensureSeedForDate(dateStr: string): Promise<Event[]> {
  let all = await getEvents();
  if (!all.some(e => e.date === dateStr)) {
    // reset and reseed from bundled sample
    await clear();
    all = await seedFromJson();
  }
  return all;
}

export const eventStorage = {
  getEvents,
  addEvent,
  updateEvent,
  clear,
  seedFromJson,
  cancelReschedule,
  ensureSeedForDate, // <—
};
