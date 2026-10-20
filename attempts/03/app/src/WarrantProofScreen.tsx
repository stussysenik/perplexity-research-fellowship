import { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { sentences, tagCounts, type WordToken } from "./ledger";
import { colors, space, type } from "./theme";
import { EvidenceSheet } from "./components/EvidenceSheet";
import { LedgerSummary } from "./components/LedgerSummary";
import { TokenLens } from "./components/TokenLens";

const prompt =
  "ok so i'm writing a memo — compare how the EU AI Act and the US Executive Order on AI handle transparency/reporting for big foundation models, and tell me which one actually requires disclosing what data the model was trained on, and when each rule kicks in. also flag if any of this is outdated.";

export function WarrantProofScreen() {
  const [activeSentence, setActiveSentence] = useState<string | null>("s1");
  const [activeToken, setActiveToken] = useState<WordToken | null>(null);
  const { width } = useWindowDimensions();
  const desktop = width > 720;
  const counts = tagCounts();

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <StatusBar style="dark" />
      <View style={[styles.page, desktop && styles.pageDesktop]}>
        <View style={[styles.app, desktop && styles.appDesktop]}>
          <View style={styles.header}>
            <View style={styles.brandRow}>
              <Text style={styles.brand}>epistemic canvas</Text>
              <Text style={styles.attempt}>attempt 03</Text>
            </View>
            <View style={styles.subRow}>
              <Text style={styles.kicker}>warrant lens</Text>
              <Text style={styles.boundary}>authorship boundary on</Text>
            </View>
            <Text style={styles.thesis}>
              every word is marked · nothing crosses unmarked
            </Text>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View testID="user-turn" style={styles.userTurn}>
              <View style={styles.turnMetaRow}>
                <Text style={styles.turnMeta}>you · human</Text>
                <Text style={styles.turnMeta}>committed text</Text>
              </View>
              <Text style={styles.userText}>{prompt}</Text>
            </View>

            <View testID="answer-card" style={styles.answerCard}>
              <View style={styles.answerHeader}>
                <Text style={styles.answerLabel}>AI · generated</Text>
                <Text style={styles.answerMeta}>untrusted proposal</Text>
              </View>

              {sentences.map((sentence) => (
                <TokenLens
                  key={sentence.id}
                  sentence={sentence}
                  active={activeSentence === sentence.id}
                  onToggle={() =>
                    setActiveSentence((current) =>
                      current === sentence.id ? null : sentence.id,
                    )
                  }
                  onToken={setActiveToken}
                />
              ))}

              <LedgerSummary counts={counts} />
            </View>

            <Text style={styles.footnote}>
              mock turn · no retrieval · every mark is local
            </Text>
          </ScrollView>
        </View>
      </View>

      <EvidenceSheet token={activeToken} onClose={() => setActiveToken(null)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.panel,
  },
  page: {
    flex: 1,
    backgroundColor: colors.panel,
  },
  pageDesktop: {
    backgroundColor: colors.wash,
    paddingVertical: space.xl,
  },
  app: {
    flex: 1,
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    backgroundColor: colors.panel,
  },
  appDesktop: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.rule,
  },
  header: {
    paddingHorizontal: space.xl,
    paddingTop: space.lg,
    paddingBottom: space.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  brandRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
  },
  brand: {
    fontFamily: type.serif,
    fontSize: 23,
    lineHeight: 28,
    color: colors.ink,
  },
  attempt: {
    fontFamily: type.mono,
    fontSize: 9,
    letterSpacing: 0.7,
    color: colors.faint,
  },
  subRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: space.xs,
    gap: space.sm,
  },
  kicker: {
    fontFamily: type.mono,
    fontSize: 9,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: colors.muted,
  },
  boundary: {
    fontFamily: type.mono,
    fontSize: 8,
    letterSpacing: 0.5,
    textTransform: "uppercase",
    color: colors.ink,
    borderWidth: 1,
    borderColor: colors.ink,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  thesis: {
    fontFamily: type.sans,
    fontSize: 11,
    lineHeight: 16,
    color: colors.faint,
    marginTop: space.sm,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: space.xl,
    paddingTop: space.lg,
    paddingBottom: space.xxl,
  },
  userTurn: {
    alignSelf: "flex-end",
    maxWidth: "94%",
    backgroundColor: colors.wash,
    padding: space.md,
  },
  turnMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: space.md,
    marginBottom: space.sm,
  },
  turnMeta: {
    fontFamily: type.mono,
    fontSize: 8,
    letterSpacing: 0.6,
    textTransform: "uppercase",
    color: colors.faint,
  },
  userText: {
    fontFamily: type.serif,
    fontSize: 15,
    lineHeight: 23,
    color: colors.ink,
  },
  answerCard: {
    borderWidth: 1,
    borderColor: colors.rule,
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    marginTop: space.lg,
  },
  answerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    paddingBottom: space.md,
  },
  answerLabel: {
    fontFamily: type.mono,
    fontSize: 9,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: colors.ink,
  },
  answerMeta: {
    fontFamily: type.mono,
    fontSize: 8,
    letterSpacing: 0.4,
    textTransform: "uppercase",
    color: colors.faint,
  },
  footnote: {
    fontFamily: type.mono,
    fontSize: 8,
    letterSpacing: 0.4,
    color: colors.faint,
    textAlign: "center",
    marginTop: space.lg,
  },
});
