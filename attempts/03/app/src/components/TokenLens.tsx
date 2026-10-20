import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Sentence, Token, WordToken } from "../ledger";
import { colors, space, type } from "../theme";
import { TagBadge } from "./TagBadge";

interface Props {
  sentence: Sentence;
  active: boolean;
  onToggle: () => void;
  onToken: (token: WordToken) => void;
}

export function TokenLens({ sentence, active, onToggle, onToken }: Props) {
  return (
    <View style={[styles.block, active && styles.activeBlock]}>
      <Pressable
        testID={`sentence-${sentence.id}`}
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={`${active ? "Close" : "Open"} word lens for ${sentence.label}`}
        style={({ pressed }) => [styles.sentencePress, pressed && styles.pressed]}
      >
        <Text style={styles.sentence}>{sentence.text}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.meta}>{active ? "lens open" : "tap to open word lens"}</Text>
          <Text style={styles.metaMark}>{active ? "−" : "+"}</Text>
        </View>
      </Pressable>

      {active ? (
        <View style={styles.lens}>
          <View style={styles.lensHeader}>
            <Text style={styles.lensTitle}>word lens · tap a word</Text>
            <Text style={styles.lensCount}>{sentence.tokens.filter(isWord).length} words</Text>
          </View>

          <View style={styles.chips}>
            {sentence.tokens.map((token) => {
              if (token.kind === "punct") {
                return (
                  <Text key={token.id} style={styles.punct}>
                    {token.text}
                  </Text>
                );
              }
              return (
                <Pressable
                  key={token.id}
                  testID={`token-${token.id}`}
                  onPress={() => onToken(token)}
                  accessibilityRole="button"
                  accessibilityLabel={`${token.text}, ${token.tag === "NO_SOURCE" ? "no source" : token.tag}`}
                  style={({ pressed }) => [
                    styles.chip,
                    token.tag === "NO_SOURCE" && styles.noSourceChip,
                    pressed && styles.chipPressed,
                  ]}
                >
                  <Text style={[styles.chipWord, token.tag === "NO_SOURCE" && styles.noSourceWord]}>
                    {token.text}
                  </Text>
                  <TagBadge tag={token.tag} compact />
                </Pressable>
              );
            })}
          </View>

          <View style={styles.legend}>
            <Text style={styles.legendText}>VER verbatim</Text>
            <Text style={styles.legendText}>PAR paraphrase</Text>
            <Text style={styles.legendText}>SYN title only</Text>
            <Text style={[styles.legendText, styles.legendAlarm]}>∅ no source</Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

function isWord(token: Token): token is WordToken {
  return token.kind === "word";
}

const styles = StyleSheet.create({
  block: {
    borderTopWidth: 1,
    borderTopColor: colors.rule,
    paddingTop: space.lg,
    paddingBottom: space.lg,
  },
  activeBlock: {
    paddingBottom: space.sm,
  },
  sentencePress: {
    gap: space.sm,
  },
  pressed: {
    opacity: 0.72,
  },
  sentence: {
    fontFamily: type.serif,
    fontSize: 20,
    lineHeight: 30,
    color: colors.ink,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  meta: {
    fontFamily: type.mono,
    fontSize: 9,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: colors.faint,
  },
  metaMark: {
    fontFamily: type.mono,
    fontSize: 13,
    color: colors.muted,
  },
  lens: {
    marginTop: space.md,
    borderWidth: 1,
    borderColor: colors.rule,
    backgroundColor: colors.wash,
    padding: space.md,
  },
  lensHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginBottom: space.sm,
  },
  lensTitle: {
    fontFamily: type.mono,
    fontSize: 9,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.muted,
  },
  lensCount: {
    fontFamily: type.mono,
    fontSize: 9,
    color: colors.faint,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 5,
  },
  punct: {
    fontFamily: type.serif,
    fontSize: 18,
    color: colors.muted,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: colors.rule,
    backgroundColor: colors.panel,
    paddingHorizontal: 5,
    paddingVertical: 3,
  },
  chipPressed: {
    backgroundColor: colors.highlight,
    borderColor: colors.ink,
  },
  noSourceChip: {
    borderColor: colors.alarm,
    backgroundColor: colors.alarmWash,
  },
  chipWord: {
    fontFamily: type.serif,
    fontSize: 15,
    lineHeight: 19,
    color: colors.ink,
  },
  noSourceWord: {
    color: colors.alarm,
  },
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: space.md,
    marginTop: space.md,
    paddingTop: space.sm,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  legendText: {
    fontFamily: type.mono,
    fontSize: 8,
    letterSpacing: 0.4,
    color: colors.faint,
  },
  legendAlarm: {
    color: colors.alarm,
  },
});
