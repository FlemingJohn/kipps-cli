import { resolve } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import { applyResourceBundle } from "../src/engine/apply.js";
import { diffResourceBundle } from "../src/engine/diff.js";
import { loadResourceFolder } from "../src/engine/load-resources.js";
import { runCli } from "../src/index.js";
import { resetMockStore, signInWithEmail } from "../src/kipps-client/kipps-client.js";

function collectOutput(): { lines: string[]; writeLine: (line: string) => void } {
  const lines: string[] = [];
  return {
    lines,
    writeLine: (line: string) => {
      lines.push(line);
    },
  };
}

describe("engine and CLI commands", () => {
  beforeEach(() => {
    resetMockStore();
  });

  it("blocks org commands until login succeeds", async () => {
    const whoamiBefore = collectOutput();
    await runCli(["whoami"], whoamiBefore.writeLine);
    expect(whoamiBefore.lines.join("\n")).toContain("Not signed in");

    await expect(runCli(["agent", "list"], collectOutput().writeLine)).rejects.toThrow("Not signed in");

    const loginOutput = collectOutput();
    await runCli(["login", "--email", "you@repairo.in", "--password", "secret"], loginOutput.writeLine);
    expect(loginOutput.lines.join("\n")).toContain("Signed in");
    expect(loginOutput.lines.join("\n")).toContain("you@repairo.in");
    expect(loginOutput.lines.join("\n")).toContain("Repairo");

    const agentOutput = collectOutput();
    await runCli(["agent", "list"], agentOutput.writeLine);
    expect(agentOutput.lines.join("\n")).toContain("Repairo Service Agent");

    const logoutOutput = collectOutput();
    await runCli(["logout"], logoutOutput.writeLine);
    expect(logoutOutput.lines.join("\n")).toContain("Signed out");
  });

  it("loads examples/repairo resources and diffs against live mock state after login", () => {
    signInWithEmail("you@repairo.in", "secret");
    const bundle = loadResourceFolder(resolve("examples/repairo"));
    expect(bundle.agent?.name).toBe("Repairo Service Agent");
    expect(bundle.functions).toHaveLength(3);
    expect(bundle.templates).toHaveLength(1);
    expect(bundle.campaigns).toHaveLength(1);

    const changes = diffResourceBundle(bundle);
    expect(changes.some((change) => change.kind === "agent" && change.operation === "update")).toBe(true);
    expect(changes.some((change) => change.kind === "function" && change.operation === "create")).toBe(true);
    expect(changes.some((change) => change.kind === "template" && change.operation === "warning")).toBe(true);

    const summary = applyResourceBundle(bundle);
    expect(summary.appliedAgents).toBe(1);
    expect(summary.appliedFunctions).toBe(3);
  });

  it("runs doctor, chat, template sync, and trace tail commands after login", async () => {
    signInWithEmail("you@repairo.in", "secret");

    const doctorOutput = collectOutput();
    await runCli(["doctor"], doctorOutput.writeLine);
    expect(doctorOutput.lines.join("\n")).toContain("gemini quota");
    expect(doctorOutput.lines.join("\n")).toContain("FAIL");

    const chatOutput = collectOutput();
    await runCli(["chat", "--message", "book a technician"], chatOutput.writeLine);
    expect(chatOutput.lines.join("\n")).toContain("Morning, afternoon, or evening?");
    expect(chatOutput.lines.join("\n")).toContain("confirm_visit_booking");

    const traceOutput = collectOutput();
    await runCli(["trace", "tail", "confirm_visit_booking"], traceOutput.writeLine);
    expect(traceOutput.lines.join("\n")).toContain("confirm_visit_booking");

    const syncOutput = collectOutput();
    await runCli(["template", "sync"], syncOutput.writeLine);
    expect(syncOutput.lines.join("\n")).toContain("5 approved");
  });

  it("checks campaign workflow, duplicates agent, and exports contacts CSV", async () => {
    signInWithEmail("you@repairo.in", "secret");

    const checkOutput = collectOutput();
    await runCli(
      ["campaign", "workflow-check", resolve("examples/repairo/campaigns/save-contact-fields.yaml")],
      checkOutput.writeLine,
    );
    expect(checkOutput.lines.join("\n")).toContain("workflow valid");

    const duplicateOutput = collectOutput();
    await runCli(["agent", "duplicate", "Lead Qualifier"], duplicateOutput.writeLine);
    expect(duplicateOutput.lines.join("\n")).toContain("Lead Qualifier Copy");

    const exportOutput = collectOutput();
    await runCli(["contact", "export"], exportOutput.writeLine);
    expect(exportOutput.lines.join("\n")).toContain("phone,name,city,applianceType,ticketId,ticketStatus");
    expect(exportOutput.lines.join("\n")).toContain("Arjun Mehta");
  });
});
