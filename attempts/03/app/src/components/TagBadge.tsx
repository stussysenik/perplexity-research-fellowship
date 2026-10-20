import { StyleSheet, Text, View } from "react-native";
import type { Tag } from "../ledger";
import { colors, type } from "../theme";

const labels: Record<Tag, string> = {
  VER: "VER",
  PAR: "PAR",
  SYN: "SYN",
  NO_SOURCE: "NO SOURCE",
};

export function TagBadge({ tag, compact = false }: { tag: Tag; compact?: boolean }) {
  const alarm = tag === "NO_SOURCE";
  return (
    <View
      style={[
        styles.badge,
        compact && styles.compact,
        alarm && styles.alarmBadge,
      ]}
    >
      <Text style={[styles.label, compact && styles.compactLabel, alarm && styles.alarmLabel]}>
        {labels[tag]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: colors.ink,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 2,
  },
  compact: {
    paddingHorizontal: 3,
    paddingVertical: 1,
  },
  alarmBadge: {
    borderColor: colors.alarm,
    backgroundColor: colors.alarmWash,
  },
  label: {
    fontFamily: type.mono,
    fontSize: 9,
    letterSpacing: 0.6,
    color: colors.ink,
  },
  compactLabel: {
    fontSize: 7,
    letterSpacing: 0.3,
  },
  alarmLabel: {
    color: colors.alarm,
  },
});
