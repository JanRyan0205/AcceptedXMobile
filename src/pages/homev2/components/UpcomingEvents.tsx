import { View, Text, TouchableOpacity, Linking, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Calendar, Clock, MoreHorizontal, Video, User } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { eventStorage, Event } from "@/utils/eventStorage";
import { formatYMDLocal } from "@/utils/date";
import fallbackHome from "@/mockData/homeUpcoming.json";

type UIEvent = Event & { mentorName?: string };

// Role → default sample name (used when only a role is stored)
const ROLE_NAME_MAP: Record<string, string> = {
  mentor: "Ryan Carter",
  counselor: "Alice Johnson",
  coach: "Kim Lee",
};

function to12h(time24?: string) {
  if (!time24) return "";
  const [h, m] = time24.split(":").map(Number);
  const ampm = h >= 12 ? "pm" : "am";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${String(hh).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
}
function parseDateTimeLocal(dateStr: string, timeStr?: string) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = (timeStr || "00:00").split(":").map(Number);
  return new Date(y, m - 1, d, hh, mm, 0, 0);
}
function getMentorName(e: any): string {
  const explicit =
    e?.mentorName ||
    e?.counselorName ||
    e?.mentor?.name ||
    e?.counselor?.name ||
    e?.hostName ||
    e?.createdByName;
  if (explicit) return String(explicit);
  const role = String(e?.createdBy || "").toLowerCase();
  return ROLE_NAME_MAP[role] || "";
}

export default function UpcomingEvents() {
  const [events, setEvents] = useState<UIEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const todayStr = formatYMDLocal(new Date());

        // Try storage first
        let all = (await eventStorage.getEvents()) as UIEvent[];

        // If storage has no events for today, add 2 home fallback items for TODAY
        const hasToday = all.some(e => e.date === todayStr);
        if (!hasToday) {
          const base = Array.isArray(fallbackHome)
            ? fallbackHome
            : (fallbackHome as any).events || [];

          const extra: UIEvent[] = (base as any[]).slice(0, 2).map((e, i) => ({
            id: String(e.id ?? `home-${i + 1}`),
            title: e.title ?? (i === 0 ? "Weekly Check‑in" : "Time Management"),
            date: todayStr, // force today so it always shows
            startTime: e.startTime ?? (i === 0 ? "09:00" : "15:00"),
            endTime: e.endTime ?? (i === 0 ? "09:30" : "16:00"),
            color: e.color || "#4f46e5",
            description: e.description ?? "Upcoming session",
            meetingUrl: e.meetingUrl ?? "https://zoom.us/j/555111222",
            mentorName:
              e.mentorName ||
              e.counselorName ||
              e.hostName ||
              e.createdByName ||
              (i === 0 ? "Alice Johnson" : "Ryan Carter"),
          }));
          all = [...all, ...extra];
        }

        if (mounted) setEvents(all);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const todayTopTwo = useMemo(() => {
    const todayStr = formatYMDLocal(new Date());
    const now = new Date();

    const todays = events
      .filter(e => e.date === todayStr)
      .sort(
        (a, b) =>
          parseDateTimeLocal(a.date, a.startTime).getTime() -
          parseDateTimeLocal(b.date, b.startTime).getTime()
      );

    const upcoming = todays.filter(
      e => parseDateTimeLocal(e.date, e.endTime || e.startTime) >= now
    );
    return (upcoming.length ? upcoming : todays).slice(0, 2);
  }, [events]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Upcoming Meetings</Text>
          <Text style={styles.subtitle}>Stay on top of your schedule</Text>
        </View>
        <TouchableOpacity style={styles.moreButton}>
          <MoreHorizontal size={20} color="#64748b" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingCard}>
          <Text style={styles.loadingText}>Loading meetings...</Text>
        </View>
      ) : todayTopTwo.length === 0 ? (
        <View style={styles.emptyCard}>
          <Calendar size={48} color="#818cf8" />
          <Text style={styles.emptyTitle}>All clear for today!</Text>
          <Text style={styles.emptySubtitle}>No remaining meetings</Text>
        </View>
      ) : (
        todayTopTwo.map((meet, idx) => {
          const mentor = (meet as any).mentorName || getMentorName(meet);
          const gradientColors: [string, string] = idx === 0
            ? ['#E45C35', '#F1A349']
            : ['#DC6F4E', '#F1A349'];

          return (
            <View key={meet.id} style={styles.meetingCard}>
              <LinearGradient
                colors={gradientColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.accentBar}
              />

              <View style={styles.cardContent}>
                <View style={styles.titleSection}>
                  <Text style={styles.meetingTitle}>{meet.title}</Text>
                  {mentor ? (
                    <View style={styles.mentorRow}>
                      <LinearGradient
                        colors={['#E45C35', '#F1A349']}
                        style={styles.mentorAvatar}
                      >
                        <User size={16} color="#fff" />
                      </LinearGradient>
                      <Text style={styles.mentorName}>{mentor}</Text>
                    </View>
                  ) : null}
                </View>

                {!!meet.description && (
                  <Text style={styles.description}>{meet.description}</Text>
                )}

                <View style={styles.badgesRow}>
                  <View style={styles.timeBadge}>
                    <Clock size={14} color="#f59e0b" />
                    <Text style={styles.timeText}>
                      {to12h(meet.startTime)}{meet.endTime ? ` - ${to12h(meet.endTime)}` : ""}
                    </Text>
                  </View>
                  <View style={styles.dateBadge}>
                    <Calendar size={14} color="#10b981" />
                    <Text style={styles.dateText}>Today</Text>
                  </View>
                </View>

                <TouchableOpacity
                  onPress={() => Linking.openURL(meet.meetingUrl || `https://zoom.us/j/${String(meet.id).padStart(9, "0")}`)}
                  activeOpacity={0.8}
                >
                  <LinearGradient
                    colors={['#E45C35', '#F1A349']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.joinButton}
                  >
                    <Video size={16} color="#fff" />
                    <Text style={styles.joinButtonText}>Join Meeting</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 24,
    backgroundColor: '#f8fafc',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  subtitle: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 2,
  },
  moreButton: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  loadingCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  loadingText: {
    fontSize: 13,
    color: '#64748b',
  },
  emptyCard: {
    backgroundColor: '#FFF5F0',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FECBB6',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#334155',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#64748b',
    marginTop: 4,
  },
  meetingCard: {
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  accentBar: {
    height: 4,
  },
  cardContent: {
    padding: 20,
  },
  titleSection: {
    marginBottom: 16,
  },
  meetingTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 8,
  },
  mentorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  mentorAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  mentorName: {
    fontSize: 13,
    color: '#475569',
    fontWeight: '500',
  },
  description: {
    fontSize: 13,
    color: '#64748b',
    lineHeight: 20,
    marginBottom: 16,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fffbeb',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#fde68a',
  },
  timeText: {
    fontSize: 11,
    color: '#b45309',
    fontWeight: '600',
    marginLeft: 6,
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#a7f3d0',
  },
  dateText: {
    fontSize: 11,
    color: '#065f46',
    fontWeight: '600',
    marginLeft: 6,
  },
  joinButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
  },
  joinButtonText: {
    fontSize: 14,
    color: '#ffffff',
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
