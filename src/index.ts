import { argv, exit } from "node:process";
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
  writeLine("kipps - CLI and terminal UI for Kipps.AI agents (mock mode)");
  writeLine("");
  writeLine("Commands:");
  writeLine("  ui [pane]                open the interactive terminal UI");
  writeLine("  login                    sign in with email and password");
  writeLine("  logout                   clear the active session");
  writeLine("  whoami                   show active user and organization");
  writeLine("  doctor                   check auto-reply, model key, quota, and WhatsApp");
  writeLine("  diff [folder]            show changes compared to a resource folder");
  writeLine("  apply [folder]           apply a resource folder");
  writeLine("  chat [agent]             chat with an agent in the terminal");
  writeLine("  agent list|get|apply|duplicate");
  writeLine("  campaign list|apply|start|workflow-check");
  writeLine("  contact list|import|export");
  writeLine("  template list|apply|sync");
  writeLine("  trace tail [filter]");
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
