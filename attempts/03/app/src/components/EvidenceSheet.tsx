import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { tagDetail, warrantFor, type WordToken } from "../ledger";
import { colors, space, type } from "../theme";
import { TagBadge } from "./TagBadge";

interface Props {
  token: WordToken | null;
  onClose: () => void;
}

export function EvidenceSheet({ token, onClose }: Props) {
  if (!token) return null;

  const warrant = warrantFor(token);
  const spanId =
    warrant.kind === "span"
      ? `${warrant.passage.id}:c${warrant.start}${warrant.end > warrant.start ? `–${warrant.end}` : ""}`
      : warrant.kind === "title"
        ? `${warrant.sourceId}:title`
        : "NO_SPAN";
  const sourceLabel =
    warrant.kind === "span"
      ? `${warrant.passage.sourceId} · ${warrant.passage.sourceTitle}`
      : warrant.kind === "title"
        ? `${warrant.sourceId} · page title`
        : "no retrieved source";
  const warrantLabel =
    token.tag === "VER"
      ? "verbatim match"
      : token.tag === "PAR"
        ? `paraphrase of “${token.warrantText ?? token.text}”`
        : token.tag === "SYN"
          ? "page title only"
          : "none";
  const sourceAuthorship = warrant.kind === "none" ? "none" : "human-authored";

  return (
    <Modal visible transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.root}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close evidence sheet"
        />

        <View testID="evidence-sheet" style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.topRow}>
            <Text style={styles.spanId}>{spanId}</Text>
            <Pressable
              onPress={onClose}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <Text style={styles.close}>×</Text>
            </Pressable>
          </View>

          <View style={styles.tagRow}>
            <TagBadge tag={token.tag} />
            <Text style={styles.sourceLabel}>{sourceLabel}</Text>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {warrant.kind === "span" ? (
              <View>
                <Text style={styles.label}>source passage · human-authored</Text>
                <View style={styles.passageCard}>
                  <Text style={styles.passage}>
                    {warrant.passage.text.slice(0, warrant.start)}
                    <Text style={styles.mark}>{warrant.exact}</Text>
                    {warrant.passage.text.slice(warrant.end + 1)}
                  </Text>
                </View>
              </View>
            ) : null}

            {warrant.kind === "title" ? (
              <View>
                <Text style={styles.label}>source title · human-authored</Text>
                <View style={styles.passageCard}>
                  <Text style={styles.titleText}>“{warrant.title}”</Text>
                </View>
              </View>
            ) : null}

            {warrant.kind === "none" ? (
              <View>
                <Text style={styles.label}>warrant</Text>
                <View style={[styles.passageCard, styles.noneCard]}>
                  <Text style={styles.noneTitle}>No span.</Text>
                  <Text style={styles.noneText}>
                    This word is marked, not hidden. It cannot inherit support from its neighbours.
                  </Text>
                </View>
              </View>
            ) : null}

            <View style={styles.meta}>
              <MetaRow label="token" value={token.text} />
              <MetaRow label="claim" value="AI-generated" />
              <MetaRow label="source" value={sourceAuthorship} />
              <MetaRow label="warrant" value={warrantLabel} />
              <MetaRow label="rule" value={tagDetail(token)} />
            </View>
          </ScrollView>

          <Text style={styles.footer}>mock evidence · no retrieval · no network</Text>
        </View>
      </View>
    </Modal>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metaRow}>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text style={styles.metaValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: colors.backdrop,
  },
  sheet: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    maxHeight: "88%",
    backgroundColor: colors.panel,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: space.xl,
    paddingTop: space.sm,
    paddingBottom: space.xxl,
  },
  handle: {
    width: 36,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.rule,
    alignSelf: "center",
    marginBottom: space.md,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  spanId: {
    fontFamily: type.mono,
    fontSize: 11,
    letterSpacing: 0.4,
    color: colors.ink,
  },
  close: {
    fontFamily: type.sans,
    fontSize: 24,
    lineHeight: 24,
    color: colors.muted,
  },
  tagRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: space.sm,
    marginTop: space.md,
    marginBottom: space.lg,
  },
  sourceLabel: {
    flex: 1,
    fontFamily: type.mono,
    fontSize: 9,
    letterSpacing: 0.3,
    textTransform: "uppercase",
    color: colors.faint,
  },
  scroll: {
    flexGrow: 0,
  },
  scrollContent: {
    paddingBottom: space.lg,
  },
  label: {
    fontFamily: type.mono,
    fontSize: 9,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: colors.faint,
    marginBottom: space.sm,
  },
  passageCard: {
    borderWidth: 1,
    borderColor: colors.rule,
    backgroundColor: colors.paper,
    padding: space.lg,
    marginBottom: space.lg,
  },
  passage: {
    fontFamily: type.serif,
    fontSize: 17,
    lineHeight: 27,
    color: colors.muted,
  },
  mark: {
    color: colors.ink,
    backgroundColor: colors.highlight,
  },
  titleText: {
    fontFamily: type.serif,
    fontSize: 19,
    lineHeight: 28,
    fontStyle: "italic",
    color: colors.ink,
  },
  noneCard: {
    borderColor: colors.alarm,
    backgroundColor: colors.alarmWash,
  },
  noneTitle: {
    fontFamily: type.sans,
    fontSize: 15,
    fontWeight: "600",
    color: colors.alarm,
    marginBottom: space.xs,
  },
  noneText: {
    fontFamily: type.sans,
    fontSize: 13,
    lineHeight: 19,
    color: colors.alarm,
  },
  meta: {
    borderTopWidth: 1,
    borderTopColor: colors.rule,
    paddingTop: space.md,
    gap: space.md,
  },
  metaRow: {
    gap: 3,
  },
  metaLabel: {
    fontFamily: type.mono,
    fontSize: 8,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: colors.faint,
  },
  metaValue: {
    fontFamily: type.sans,
    fontSize: 13,
    lineHeight: 19,
    color: colors.ink,
  },
  footer: {
    fontFamily: type.mono,
    fontSize: 8,
    letterSpacing: 0.5,
    color: colors.faint,
    textAlign: "center",
    marginTop: space.sm,
  },
});
