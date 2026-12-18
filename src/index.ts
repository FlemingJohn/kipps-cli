import { argv, exit } from "node:process";
import { formatBorderedTable, paintText, writeTableLines } from "./commands/terminal-box.js";
import { kippsColors } from "./theme.js";
import { runAgentApplyCommand } from "./commands/agent/apply.js";
import { runAgentDuplicateCommand } from "./commands/agent/duplicate.js";
import { runAgentGetCommand } from "./commands/agent/get.js";
import { runAgentListCommand } from "./commands/agent/list.js";
import { runApplyCommand } from "./commands/apply.js";
import { runCampaignApplyCommand } from "./commands/campaign/apply.js";
import { runCampaignListCommand } from "./commands/campaign/list.js";
import { runCampaignStartCommand } from "./commands/campaign/start.js";
import { runCampaignWorkflowCheckCommand } from "./commands/campaign/workflow-check.js";
import { runChatCommand } from "./commands/chat.js";
import { runContactExportCommand } from "./commands/contact/export.js";
import { runContactImportCommand } from "./commands/contact/import.js";
import { runContactListCommand } from "./commands/contact/list.js";
import { runDiffCommand } from "./commands/diff.js";
import { runDoctorCommand } from "./commands/doctor.js";
import { runLoginCommand } from "./commands/login.js";
import { runLogoutCommand } from "./commands/logout.js";
import { runTemplateApplyCommand } from "./commands/template/apply.js";
import { runTemplateListCommand } from "./commands/template/list.js";
import { runTemplateSyncCommand } from "./commands/template/sync.js";
import { runTraceTailCommand } from "./commands/trace/tail.js";
import { runUiCommand } from "./commands/ui.js";
import { runWhoamiCommand } from "./commands/whoami.js";

function printHelp(writeLine: (line: string) => void = console.log): void {
  writeLine(`${paintText("kipps", kippsColors.text)} ${paintText("●", kippsColors.accent)} CLI and terminal UI for Kipps.AI agents`);

  const commandRows = [
    { command: "ui [pane]", description: "Open the interactive terminal UI" },
    { command: "login / logout", description: "Sign in or clear the active session" },
    { command: "whoami", description: "Show active user and organization" },
    { command: "doctor", description: "Check auto-reply, model key, quota, WhatsApp" },
    { command: "diff / apply", description: "Preview or apply a resource folder" },
    { command: "chat [agent]", description: "Chat with an agent in the terminal" },
    { command: "agent <action>", description: "list · get · apply · duplicate" },
    { command: "campaign <action>", description: "list · apply · start · workflow-check" },
    { command: "contact <action>", description: "list · import · export" },
    { command: "template <action>", description: "list · apply · sync" },
    { command: "trace tail [filter]", description: "Stream agent steps and tool calls" },
  ];

  const lines = formatBorderedTable(
    [
      { title: "COMMAND", getValue: (row) => paintText(row.command, kippsColors.text) },
      { title: "DESCRIPTION", getValue: (row) => paintText(row.description, kippsColors.muted) },
    ],
    commandRows,
  );
  writeTableLines(lines, writeLine);
}

export async function runCli(rawArguments: string[], writeLine: (line: string) => void = console.log): Promise<void> {
  const [command, subcommand, ...remaining] = rawArguments;

  if (!command || command === "--help" || command === "-h" || command === "help") {
    printHelp(writeLine);
    return;
  }

  if (command === "ui") {
    await runUiCommand(subcommand ? [subcommand, ...remaining] : []);
    return;
  }
  if (command === "login") {
    await runLoginCommand(subcommand ? [subcommand, ...remaining] : [], writeLine);
    return;
  }
  if (command === "logout") {
    runLogoutCommand(writeLine);
    return;
  }
  if (command === "whoami") {
    runWhoamiCommand(writeLine);
    return;
  }
  if (command === "doctor") {
    runDoctorCommand(writeLine);
    return;
  }
  if (command === "diff") {
    runDiffCommand(subcommand ? [subcommand, ...remaining] : [], writeLine);
    return;
  }
  if (command === "apply") {
    runApplyCommand(subcommand ? [subcommand, ...remaining] : [], writeLine);
    return;
  }
  if (command === "chat") {
    await runChatCommand(subcommand ? [subcommand, ...remaining] : [], writeLine);
    return;
  }

  if (command === "agent") {
    if (subcommand === "list") {
      runAgentListCommand(writeLine);
      return;
    }
    if (subcommand === "get") {
      runAgentGetCommand(remaining, writeLine);
      return;
    }
    if (subcommand === "apply") {
      runAgentApplyCommand(remaining, writeLine);
      return;
    }
    if (subcommand === "duplicate") {
      runAgentDuplicateCommand(remaining, writeLine);
      return;
    }
  }

  if (command === "campaign") {
    if (subcommand === "list") {
      runCampaignListCommand(writeLine);
      return;
    }
    if (subcommand === "apply") {
      runCampaignApplyCommand(remaining, writeLine);
      return;
    }
    if (subcommand === "start") {
      runCampaignStartCommand(remaining, writeLine);
      return;
    }
    if (subcommand === "workflow-check") {
      runCampaignWorkflowCheckCommand(remaining, writeLine);
      return;
    }
  }

  if (command === "contact") {
    if (subcommand === "list") {
      runContactListCommand(writeLine);
      return;
    }
    if (subcommand === "import") {
      runContactImportCommand(remaining, writeLine);
      return;
    }
    if (subcommand === "export") {
      runContactExportCommand(remaining, writeLine);
      return;
    }
  }

  if (command === "template") {
    if (subcommand === "list") {
      runTemplateListCommand(writeLine);
      return;
    }
    if (subcommand === "apply") {
      runTemplateApplyCommand(remaining, writeLine);
      return;
    }
    if (subcommand === "sync") {
      runTemplateSyncCommand(writeLine);
      return;
    }
  }

  if (command === "trace" && subcommand === "tail") {
    runTraceTailCommand(remaining, writeLine);
    return;
  }

  throw new Error(`Unknown command: ${rawArguments.join(" ")}`);
}

const isDirectExecution = argv[1]?.endsWith("index.ts") || argv[1]?.endsWith("index.js");
if (isDirectExecution) {
  runCli(argv.slice(2)).catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    exit(1);
  });
}
