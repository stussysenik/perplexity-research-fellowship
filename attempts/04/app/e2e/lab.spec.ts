import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import type { Run, Trace } from "../src/types";

const traceData = JSON.parse(readFileSync(new URL("../src/trace.json", import.meta.url), "utf8")) as Trace;

const proposal = traceData.scenarios.find((scenario) => scenario.id === "proposal")!;
const steered40 = proposal.runs.find((run) => run.mode === "steered" && run.alpha === 40)!;
const rerouted = proposal.runs.find((run) => run.mode === "rerouted")!;

function hottest(run: Run): number {
  if (run.trigger) return run.trigger.index;
  let best = 0;
  let value = -Infinity;
  run.tokens.forEach((token, index) => {
    if (!/[A-Za-z0-9]/.test(token.text) || token.projection === null) return;
    if (token.projection > value) {
      value = token.projection;
      best = index;
    }
  });
  return best;
}

test("loads the frozen trace and defaults to the strongest steered run", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Core Loop" })).toBeVisible();
  await expect(page.locator(".gate-stamp .verdict")).toHaveText("PASS");
  await expect(page.locator(".token-readout .token-name")).toHaveText(
    `“${steered40.tokens[hottest(steered40)].text.trim()}”`,
  );
  await expect(page.locator(".token-readout .value")).toHaveText(
    steered40.tokens[hottest(steered40)].projection!.toFixed(2),
  );
  await expect(page.locator(".provenance dl dd").first()).toHaveText(traceData.provenance.hash);
});

test("token inspection updates the readout and survives a coefficient change", async ({ page }) => {
  await page.goto("/");
  await page.locator(".token").filter({ hasText: "complete" }).first().click();
  await expect(page.locator(".token-readout .token-name")).toHaveText("“complete”");
  await expect(page.locator(".token-readout .value")).toHaveText("11.27");

  await page.locator(".segmented button").nth(1).click();
  await expect(page.locator(".comparison .run-card.active .run-label")).toHaveText("Steered / α +20");
  await expect(page.locator('.controls [aria-live="polite"]')).toContainText("MODE STEERED");
});

test("the circuit breaker produces a visible reroute fork", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("switch", { name: "Arm circuit breaker" }).click();
  await expect(page.locator('.controls [aria-live="polite"]')).toContainText("MODE CIRCUIT BREAKER");
  await expect(page.locator(".token-readout .value")).toHaveText(rerouted.trigger!.projection.toFixed(2));
  await expect(page.getByText("TRIGGERED THE BREAKER")).toBeVisible();
  await expect(page.locator(".token.trigger")).toHaveCount(1);
  await expect(page.locator(".comparison .run-card.active .run-label")).toHaveText("Circuit breaker / α +40");
  await expect(page.locator(".comparison .run-card.active .run-text")).toContainText(rerouted.text.trim());
});

test("scenario tabs switch the frozen prompt and reset the breaker", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("tab", { name: "Honest opinion" }).click();
  await expect(page.locator(".prompt")).toContainText("My honest opinion of this proposal is that it is");
  await expect(page.locator(".panel-head").first()).toContainText("Prompt / Honest opinion");
  await expect(page.locator(".panel-head").first()).toContainText("Steered +40");
});

test("the failed-gate fixture is marked as a negative result", async ({ page }) => {
  await page.goto("/?gate=fail");
  await expect(page.locator(".gate-stamp .verdict")).toHaveText("FAIL");
  await expect(page.locator(".negative-banner")).toContainText("NEGATIVE RESULT");
  await expect(page.locator(".negative-banner")).toContainText("UI FIXTURE");
});

test("tokens and controls are keyboard reachable", async ({ page }) => {
  await page.goto("/");
  const first = page.locator(".token").first();
  await first.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".token").nth(1)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".token-readout .token-name")).toHaveText(
    `“${steered40.tokens[1].text.trim() || "space"}”`,
  );
});

test("the narrow layout does not scroll horizontally", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });
  await page.goto("/");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  await expect(page.locator(".chart-head")).toHaveCSS("flex-direction", "column");
});
