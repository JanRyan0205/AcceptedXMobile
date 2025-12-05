import { View, Text, TouchableOpacity, Animated, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { CheckCircle, Clock, Sparkles } from "lucide-react-native";
import { useRef, useEffect } from "react";

type Opportunity = {
  id: string;
  title: string;
  tag?: string;
  status: "pending" | "completed";
  delta?: number; // +X
};

type Props = {
  monthLabel?: string;
  items?: Opportunity[];
};

const fallbackItems: Opportunity[] = [
  { id: "1", title: "FOX 13 Seattle", tag: "Social Validation", status: "pending", delta: 0 },
  { id: "2", title: "asdasd", tag: "Project", status: "pending", delta: 0 },
  {
    id: "3",
    title: "Biomedical Engineering: An Introduction to Medicine’s Future",
    tag: "Academics",
    status: "completed",
    delta: 0,
  },
  { id: "4", title: "CodeRED: Astra", tag: "Competition", status: "pending", delta: 0 },
  {
    id: "5",
    title: "INTERalliance INTERnship program",
    tag: "Internship/Shadowing",
    status: "pending",
    delta: 0,
  },
  {
    id: "6",
    title: "Science, Technology, and Reconstructive Surgery (STaRS) Summer Program",
    tag: "Internship/Shadowing",
    status: "completed",
    delta: 0,
  },
];

const COLORS = {
  success: "#059669", // solid green (success)
  warning: "#D4A529", // solid muted yellow (warning)
};

const cardStyles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
    position: 'relative', // allow absolute positioning inside card
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 8,
    lineHeight: 20,
  },
  badgesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  tagBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  tagText: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  deltaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  deltaText: {
    fontSize: 11,
    color: '#ffffff',
    fontWeight: 'bold',
    marginLeft: 4,
  },

  // new style for absolute bottom-right green badge
  deltaBadgeAbsolute: {
    position: 'absolute',
    right: 16,     // moved to bottom-right
    bottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    zIndex: 2,
    elevation: 3,
  },
});

const listStyles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingVertical: 24,
    backgroundColor: '#ffffff',
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 4,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  monthText: {
    fontSize: 13,
    color: '#64748b',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#94a3b8',
    marginHorizontal: 8,
  },
  countText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#DC6F4E',
  },
});

const OpportunityCard = ({ op, idx }: { op: Opportunity; idx: number }) => {
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        delay: idx * 80,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        delay: idx * 80,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // use solid semantic colors (same color twice for LinearGradient -> solid)
  const iconColor = op.status === "completed" ? COLORS.success : COLORS.warning;
  const iconGradient: [string, string] = [iconColor, iconColor];

  const IconComp = op.status === "completed" ? CheckCircle : Clock;
  const cardBorderColor = op.status === "completed" ? '#a7f3d0' : '#C79E2E';

  return (
    <Animated.View
      style={[
        cardStyles.container,
        { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.7}
        style={[cardStyles.card, { borderColor: cardBorderColor }]}
      >
        <View style={cardStyles.row}>
          <LinearGradient
            colors={iconGradient}
            style={cardStyles.iconContainer}
          >
            <IconComp size={20} color="#ffffff" />
          </LinearGradient>

          <View style={cardStyles.content}>
            <Text numberOfLines={2} style={cardStyles.title}>
              {op.title}
            </Text>

            <View style={cardStyles.badgesRow}>
              {op.tag ? (
                <View style={cardStyles.tagBadge}>
                  <Text style={cardStyles.tagText}>{op.tag}</Text>
                </View>
              ) : null}
              {/* delta removed from inline badges; now absolute bottom-left */}
            </View>
          </View>
        </View>

        {/* green bottom-right delta badge (solid success) */}
        <LinearGradient
          colors={[COLORS.success, COLORS.success]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={cardStyles.deltaBadgeAbsolute}
        >
          <Sparkles size={12} color="#ffffff" />
          <Text style={cardStyles.deltaText}>
            +{typeof op.delta === "number" ? op.delta : 0}
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function OpportunitiesList({ monthLabel = "October 2025", items = fallbackItems }: Props) {
  return (
    <View style={listStyles.container}>
      <View style={listStyles.header}>
        <Text style={listStyles.title}>Your Opportunities</Text>
        <View style={listStyles.subtitleRow}>
          <Text style={listStyles.monthText}>{monthLabel}</Text>
          <View style={listStyles.dot} />
          <Text style={listStyles.countText}>{items.length} available</Text>
        </View>
      </View>

      <View>
        {items.map((op, idx) => (
          <OpportunityCard key={op.id} op={op} idx={idx} />
        ))}
      </View>
    </View>
  );
}