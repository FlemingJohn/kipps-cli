import { render } from "ink-testing-library";
import { beforeEach, describe, expect, it } from "vitest";
import { resetMockStore } from "../src/kipps-client/kipps-client.js";
import { App } from "../src/tui/app.js";

function waitForRender(): Promise<void> {
  return new Promise((resolveTimer) => {
    setTimeout(resolveTimer, 20);
  });
}

async function submitText(stdin: { write: (value: string) => void }, text: string): Promise<void> {
  stdin.write(text);
  await waitForRender();
  stdin.write("\r");
  await waitForRender();
}

describe("Claude Code style Ink TUI with auth-first flow", () => {
  beforeEach(() => {
    resetMockStore();
  });

  it("starts signed out with a clean home screen, authenticates first, then shows org data", async () => {
    const screen = render(<App streamTraces={false} />);
    await waitForRender();

    const homeFrame = screen.lastFrame() ?? "";
    expect(homeFrame).toContain("╭");
    expect(homeFrame).toContain("Welcome to Kipps CLI");
    expect(homeFrame).toContain("not signed in");
    expect(homeFrame).toContain("/login");
    expect(homeFrame).not.toContain("Repairo Service Agent");
    expect(homeFrame).not.toContain("/templates");

    await submitText(screen.stdin, "/agents");
    expect(screen.lastFrame()).toContain("Account & Auth");
    expect(screen.lastFrame()).toContain("Not signed in. Run /login");

    await submitText(screen.stdin, "/login");
    expect(screen.lastFrame()).toContain("Email:");

    await submitText(screen.stdin, "you@repairo.in");
    expect(screen.lastFrame()).toContain("Password:");

    await submitText(screen.stdin, "secret");
    expect(screen.lastFrame()).toContain("Repairo Service Agent");
    expect(screen.lastFrame()).toContain("Warranty Escalation Bot");
    expect(screen.lastFrame()).toContain("https://repairo.example.in/issue-reports");

    await submitText(screen.stdin, "/campaigns");
    expect(screen.lastFrame()).toContain("Router: ticket_id not empty");
    expect(screen.lastFrame()).toContain("repairo-feedback-followup");

    await submitText(screen.stdin, "/contacts");
    expect(screen.lastFrame()).toContain("Kabir Verma");

    await submitText(screen.stdin, "/traces");
    expect(screen.lastFrame()).toContain("report_issue");

    await submitText(screen.stdin, "/doctor");
    expect(screen.lastFrame()).toContain("gemini quota");

    await submitText(screen.stdin, "/diff");
    expect(screen.lastFrame()).toContain("Diff");
    expect(screen.lastFrame()).toContain("confirm_visit_booking");

    await submitText(screen.stdin, "/apply");
    expect(screen.lastFrame()).toContain("Apply");
    expect(screen.lastFrame()).toContain("applied 1 agent");

    await submitText(screen.stdin, "/help");
    expect(screen.lastFrame()).toContain("Help & Command Reference");

    await submitText(screen.stdin, "/templates");
    expect(screen.lastFrame()).toContain("repair_completed");
    expect(screen.lastFrame()).toContain("payment_received");

    await submitText(screen.stdin, "/sync");
    expect(screen.lastFrame()).toContain("5 approved");

    await submitText(screen.stdin, "/logout");
    expect(screen.lastFrame()).toContain("/home");
    expect(screen.lastFrame()).toContain("not signed in");

    screen.unmount();
  });

  it("sends plain text messages directly to chat after signing in", async () => {
    const screen = render(<App streamTraces={false} />);
    await waitForRender();

    await submitText(screen.stdin, "/login you@repairo.in secret");
    expect(screen.lastFrame()).toContain("Repairo Service Agent");

    await submitText(screen.stdin, "book a technician");

    const frame = screen.lastFrame() ?? "";
    expect(frame).toContain("/chat");
    expect(frame).toContain("confirm_visit_booking");
    expect(frame).toContain("Morning, afternoon, or evening?");

    screen.unmount();
  });
});
