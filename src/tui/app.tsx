import { Box, useApp, useInput } from "ink";
import { useState } from "react";
import { applyResourceBundle, type ApplySummary } from "../engine/apply.js";
import { diffResourceBundle, type ResourceChange } from "../engine/diff.js";
import { loadResourceFolder } from "../engine/load-resources.js";
import {
  getAccountSummary,
  getAgentByIdentifier,
  getInitialChatTurns,
  sendMockChatMessage,
  signInWithEmail,
  signOutSession,
  syncTemplates,
  type ChatTurn,
} from "../kipps-client/kipps-client.js";
import { Header, type PaneName } from "./components/header.js";
import { SlashPrompt } from "./components/slash-prompt.js";
import { useTerminalSize } from "./hooks/use-terminal-size.js";
import { AccountPane } from "./panes/account-pane.js";
import { AgentsPane } from "./panes/agents-pane.js";
import { ApplyPane, type AppliedResourceLine } from "./panes/apply-pane.js";
import { CampaignsPane } from "./panes/campaigns-pane.js";
import { ChatPane } from "./panes/chat-pane.js";
import { ContactsPane } from "./panes/contacts-pane.js";
import { DiffPane } from "./panes/diff-pane.js";
import { DoctorPane } from "./panes/doctor-pane.js";
import { HelpPane } from "./panes/help-pane.js";
import { HomePane } from "./panes/home-pane.js";
import { TemplatesPane } from "./panes/templates-pane.js";
import { TracesPane } from "./panes/traces-pane.js";

export interface AppProps {
  initialPane?: PaneName;
  streamTraces?: boolean;
}

const fallbackDiffChanges: ResourceChange[] = [
  { operation: "update", kind: "agent", name: "Repairo Service Agent", summary: "model gemini-3.6-flash -> gemini-3.7-flash" },
  { operation: "create", kind: "function", name: "confirm_visit_booking", summary: "new" },
  { operation: "create", kind: "function", name: "submit_rating", summary: "new" },
  { operation: "warning", kind: "template", name: "repair_completed", summary: "pending Meta approval" },
  { operation: "unchanged", kind: "campaign", name: "repairo-save-contact-fields", summary: "unchanged" },
];

const fallbackApplySummary: ApplySummary = {
  appliedAgents: 1,
  appliedFunctions: 3,
  appliedTemplates: 1,
  appliedCampaigns: 1,
};

const fallbackApplyItems: AppliedResourceLine[] = [
  { kind: "agent", name: "Repairo Service Agent", detail: "gemini-3.7-flash" },
  { kind: "function", name: "report_issue", detail: "POST /issue-reports" },
  { kind: "function", name: "confirm_visit_booking", detail: "POST /visit-bookings" },
  { kind: "function", name: "submit_rating", detail: "POST /feedback" },
  { kind: "template", name: "repair_completed", detail: "UTILITY (en)" },
  { kind: "campaign", name: "repairo-save-contact-fields", detail: "running" },
];

export function App({ initialPane = "home", streamTraces = true }: AppProps) {
  const { exit } = useApp();
  const terminalSize = useTerminalSize();
  const [activePane, setActivePane] = useState<PaneName>(initialPane);
  const [activeAgentName, setActiveAgentName] = useState("Repairo Service Agent");
  const [promptValue, setPromptValue] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | undefined>(undefined);
  const [chatTurns, setChatTurns] = useState<ChatTurn[]>(() => getInitialChatTurns());
  const [diffChanges, setDiffChanges] = useState<ResourceChange[]>(fallbackDiffChanges);
  const [diffSource, setDiffSource] = useState("examples/repairo");
  const [applySummary, setApplySummary] = useState<ApplySummary>(fallbackApplySummary);
  const [applyItems, setApplyItems] = useState<AppliedResourceLine[]>(fallbackApplyItems);
  const [applySource, setApplySource] = useState("examples/repairo");
  const [_accountVersion, setAccountVersion] = useState(0);

  const account = getAccountSummary();
  const activeAgent = getAgentByIdentifier(activeAgentName);
  const activeAgentModel = activeAgent?.model ?? "gemini-3.6-flash";
  const promptEmpty = promptValue.length === 0;

  useInput((_input, key) => {
    if (key.escape && promptValue.length > 0) {
      setPromptValue("");
    }
  });

  function computeDiffView(): void {
    try {
      const bundle = loadResourceFolder("examples/repairo");
      setDiffChanges(diffResourceBundle(bundle));
      setDiffSource("examples/repairo");
    } catch {
      setDiffChanges(fallbackDiffChanges);
      setDiffSource("mock preview");
    }
    setActivePane("diff");
  }

  function computeApplyView(): void {
    try {
      const bundle = loadResourceFolder("examples/repairo");
      const summary = applyResourceBundle(bundle);
      const items: AppliedResourceLine[] = [];
      if (bundle.agent) {
        items.push({ kind: "agent", name: bundle.agent.name, detail: bundle.agent.model });
      }
      for (const agentFunction of bundle.functions) {
        items.push({ kind: "function", name: agentFunction.name, detail: `${agentFunction.method} ${agentFunction.url}` });
      }
      for (const template of bundle.templates) {
        items.push({ kind: "template", name: template.name, detail: `${template.category} (${template.language})` });
      }
      for (const campaign of bundle.campaigns) {
        items.push({ kind: "campaign", name: campaign.name, detail: campaign.status });
      }
      setApplySummary(summary);
      setApplyItems(items);
      setApplySource("examples/repairo");
    } catch {
      setApplySummary(fallbackApplySummary);
      setApplyItems(fallbackApplyItems);
      setApplySource("mock preview");
    }
    setActivePane("apply");
  }

  function runSlashCommand(commandText: string): void {
    const command = commandText.trim().toLowerCase();
    setStatusMessage(undefined);

    if (command === "/home") {
      setActivePane("home");
      return;
    }
    if (command === "/help") {
      setActivePane("help");
      return;
    }
    if (command === "/agents") {
      setActivePane("agents");
      return;
    }
    if (command === "/campaigns") {
      setActivePane("campaigns");
      return;
    }
    if (command === "/contacts") {
      setActivePane("contacts");
      return;
    }
    if (command === "/traces") {
      setActivePane("traces");
      return;
    }
    if (command === "/chat") {
      setActivePane("chat");
      return;
    }
    if (command === "/templates") {
      setActivePane("templates");
      return;
    }
    if (command === "/doctor") {
      setActivePane("doctor");
      return;
    }
    if (command === "/whoami") {
      setActivePane("account");
      return;
    }
    if (command === "/login") {
      signInWithEmail("you@repairo.in", "mock-password");
      setAccountVersion((previous) => previous + 1);
      setActivePane("account");
      setStatusMessage("Signed in as you@repairo.in (org: Repairo).");
      return;
    }
    if (command === "/logout") {
      signOutSession();
      setAccountVersion((previous) => previous + 1);
      setActivePane("account");
      setStatusMessage("Signed out of mock session.");
      return;
    }
    if (command === "/clear") {
      setChatTurns([]);
      setActivePane("chat");
      return;
    }
    if (command === "/sync") {
      const updated = syncTemplates();
      const approvedCount = updated.filter((template) => template.status === "approved").length;
      setActivePane("templates");
      setStatusMessage(`Synced templates with Meta: ${approvedCount} approved.`);
      return;
    }
    if (command === "/diff") {
      computeDiffView();
      return;
    }
    if (command === "/apply") {
      computeApplyView();
      return;
    }
    if (command === "/quit" || command === "/exit") {
      exit();
      return;
    }

    setStatusMessage(`Unknown command: ${command}. Type / to see available commands.`);
  }

  function handleSendChatMessage(messageText: string): void {
    const customerTurn: ChatTurn = {
      id: `turn-customer-${Date.now()}`,
      sender: "customer",
      text: messageText,
    };
    const agentReply = sendMockChatMessage(activeAgentName, messageText);
    setChatTurns((previous) => [...previous, customerTurn, agentReply]);
    setActivePane("chat");
  }

  function handleSelectAgent(agentName: string): void {
    setActiveAgentName(agentName);
    setActivePane("chat");
  }

  return (
    <Box width={terminalSize.columns} height={terminalSize.rows} flexDirection="column">
      <Header
        organizationName={account.organizationName || "Offline"}
        userEmail={account.email || "not signed in"}
        activePane={activePane}
      />

      <Box flexDirection="column" flexGrow={1}>
        {activePane === "home" ? (
          <HomePane
            terminalWidth={terminalSize.columns}
            organizationName={account.organizationName || "Offline"}
            userEmail={account.email || "not signed in"}
            activeAgentName={activeAgentName}
            activeAgentModel={activeAgentModel}
            statusMessage={statusMessage}
          />
        ) : null}
        {activePane === "agents" ? (
          <AgentsPane
            promptEmpty={promptEmpty}
            onSelectAgentForChat={handleSelectAgent}
            statusMessage={statusMessage}
          />
        ) : null}
        {activePane === "campaigns" ? <CampaignsPane promptEmpty={promptEmpty} /> : null}
        {activePane === "contacts" ? <ContactsPane promptEmpty={promptEmpty} /> : null}
        {activePane === "traces" ? <TracesPane streamEnabled={streamTraces} promptEmpty={promptEmpty} /> : null}
        {activePane === "chat" ? <ChatPane agentName={activeAgentName} turns={chatTurns} /> : null}
        {activePane === "templates" ? (
          <TemplatesPane promptEmpty={promptEmpty} statusMessage={statusMessage} />
        ) : null}
        {activePane === "doctor" ? <DoctorPane /> : null}
        {activePane === "diff" ? <DiffPane changes={diffChanges} sourceLabel={diffSource} /> : null}
        {activePane === "apply" ? (
          <ApplyPane summary={applySummary} items={applyItems} sourceLabel={applySource} />
        ) : null}
        {activePane === "account" ? <AccountPane session={account} statusMessage={statusMessage} /> : null}
        {activePane === "help" ? <HelpPane /> : null}
      </Box>

      <SlashPrompt
        value={promptValue}
        onChange={setPromptValue}
        onRunCommand={runSlashCommand}
        onSendMessage={handleSendChatMessage}
        activeAgentName={activeAgentName}
        activeAgentModel={activeAgentModel}
        focused={true}
      />
    </Box>
  );
}
