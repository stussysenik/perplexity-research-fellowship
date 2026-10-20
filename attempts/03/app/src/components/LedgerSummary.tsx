import { StyleSheet, Text, View } from "react-native";
import type { Tag } from "../ledger";
import { colors, space, type } from "../theme";

interface Props {
  counts: Record<Tag | "total", number>;
}

export function LedgerSummary({ counts }: Props) {
  const marked = counts.total - counts.NO_SOURCE;

  return (
    <View testID="ledger-summary" style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.label}>claim ledger</Text>
        <Text style={styles.invariant}>0 unmarked</Text>
      </View>

      <View style={styles.counts}>
        <Count label="VER" value={counts.VER} />
        <Count label="PAR" value={counts.PAR} />
        <Count label="SYN" value={counts.SYN} />
        <Count label="NO SOURCE" value={counts.NO_SOURCE} alarm />
      </View>

      <Text style={styles.foot}>
        {marked} of {counts.total} words marked · {counts.NO_SOURCE} unsupported
      </Text>
    </View>
  );
}

function Count({ label, value, alarm = false }: { label: string; value: number; alarm?: boolean }) {
  return (
    <View style={styles.count}>
      <Text style={[styles.value, alarm && styles.alarm]}>{value}</Text>
      <Text style={[styles.countLabel, alarm && styles.alarm]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.rule,
    backgroundColor: colors.panel,
    padding: space.md,
    marginTop: space.lg,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: space.md,
  },
  label: {
    fontFamily: type.mono,
    fontSize: 9,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.muted,
  },
  invariant: {
    fontFamily: type.mono,
    fontSize: 9,
    color: colors.faint,
  },
  counts: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: space.lg,
  },
  count: {
    minWidth: 48,
  },
  value: {
    fontFamily: type.mono,
    fontSize: 20,
    lineHeight: 23,
    color: colors.ink,
  },
  countLabel: {
    fontFamily: type.mono,
    fontSize: 8,
    letterSpacing: 0.6,
    color: colors.faint,
  },
  alarm: {
    color: colors.alarm,
  },
  foot: {
    fontFamily: type.mono,
    fontSize: 9,
    lineHeight: 15,
    color: colors.faint,
    marginTop: space.md,
    paddingTop: space.sm,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
});
