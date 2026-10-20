import { Platform } from "react-native";

function pick(ios: string, android: string, web: string): string {
  return Platform.select({ ios, android, web, default: web }) ?? web;
}

export const colors = {
  ink: "#151412",
  muted: "#6c685f",
  faint: "#9a958b",
  rule: "#ddd8ce",
  paper: "#f8f6f1",
  panel: "#ffffff",
  wash: "#f1eee6",
  highlight: "#efe1b9",
  alarm: "#861f1f",
  alarmWash: "#f6e7e7",
  backdrop: "rgba(21, 20, 18, 0.35)",
};

export const type = {
  serif: pick("Georgia", "serif", 'Georgia, "Times New Roman", serif'),
  sans: pick("System", "sans-serif", "system-ui, -apple-system, sans-serif"),
  mono: pick("Menlo", "monospace", 'ui-monospace, SFMono-Regular, Menlo, monospace'),
};

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};
