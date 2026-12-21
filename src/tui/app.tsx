import { Box, Text, useApp, useInput } from "ink";
import { useState } from "react";
import { kippsColors } from "../theme.js";
import { applyResourceBundle, type ApplySummary } from "../engine/apply.js";
import { diffResourceBundle, type ResourceChange } from "../engine/diff.js";
import { loadResourceFolder } from "../engine/load-resources.js";
import {
  getAccountSummary,
  getAgentByIdentifier,
  getInitialChatTurns,
  isSignedIn,
  listAgents,
  sendMockChatMessage,
  signInWithEmail,
  signOutSession,
  syncTemplates,
  type ChatTurn,
} from "../kipps-client/kipps-client.js";
import { Header, type PaneName } from "./components/header.js";
import { SlashPrompt, type LoginStep } from "./components/slash-prompt.js";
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
  onClearScreen?: () => void;
}

const fallbackDiffChanges: ResourceChange[] = [
  { operation: "update", kind: "agent", name: "Repairo Service Agent", summary: "model gemini-flash-latest -> gemini-flash-latest" },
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
  { kind: "agent", name: "Repairo Service Agent", detail: "gemini-flash-latest" },
  { kind: "function", name: "report_issue", detail: "POST /issue-reports" },
  { kind: "function", name: "confirm_visit_booking", detail: "POST /visit-bookings" },
  { kind: "function", name: "submit_rating", detail: "POST /feedback" },
  { kind: "template", name: "repair_completed", detail: "UTILITY (en)" },
  { kind: "campaign", name: "repairo-save-contact-fields", detail: "running" },
];

const protectedPanes: PaneName[] = ["agents", "campaigns", "contacts", "traces", "chat", "templates", "doctor", "diff", "apply"];

export function App({ initialPane = "home", streamTraces = true, onClearScreen }: AppProps) {
  const { exit } = useApp();
  const terminalSize = useTerminalSize(onClearScreen);
  const signedInNow = isSignedIn();
  const startingPane: PaneName = protectedPanes.includes(initialPane) && !signedInNow ? "account" : initialPane;

  const [activePane, setActivePane] = useState<PaneName>(startingPane);
  const [activeAgentName, setActiveAgentName] = useState(() =>
    signedInNow ? (listAgents()[0]?.name ?? "Repairo Service Agent") : "",
  );
  const [promptValue, setPromptValue] = useState("");
  const [loginStep, setLoginStep] = useState<LoginStep>("none");
  const [pendingEmail, setPendingEmail] = useState("");
  const [statusMessage, setStatusMessage] = useState<string | undefined>(() =>
    protectedPanes.includes(initialPane) && !signedInNow
      ? "Not signed in. Run /login to connect your organization."
      : undefined,
  );
  const [chatTurns, setChatTurns] = useState<ChatTurn[]>(() =>
    signedInNow ? getInitialChatTurns() : [],
  );
  const [diffChanges, setDiffChanges] = useState<ResourceChange[]>(fallbackDiffChanges);
  const [diffSource, setDiffSource] = useState("examples/repairo");
  const [applySummary, setApplySummary] = useState<ApplySummary>(fallbackApplySummary);
  const [applyItems, setApplyItems] = useState<AppliedResourceLine[]>(fallbackApplyItems);
  const [applySource, setApplySource] = useState("examples/repairo");

  const account = getAccountSummary();
  const authenticated = isSignedIn();
  const activeAgent = authenticated && activeAgentName.length > 0 ? getAgentByIdentifier(activeAgentName) : undefined;
  const activeAgentModel = activeAgent?.model ?? "";
  const promptEmpty = promptValue.length === 0 && loginStep === "none";

  useInput((_input, key) => {
    if (key.escape) {
      if (loginStep !== "none") {
        setLoginStep("none");
        setPendingEmail("");
        setPromptValue("");
        setStatusMessage("Login cancelled.");
        return;
      }
      if (promptValue.length > 0) {
        setPromptValue("");
      }
    }
  });

  function requireAuthGate(): boolean {
    if (isSignedIn()) {
      return true;
    }
    setActivePane("account");
    setStatusMessage("Not signed in. Run /login to authenticate your organization.");
    return false;
  }

  function completeLogin(email: string, password: string): void {
    const session = signInWithEmail(email, password);
    const orgAgents = listAgents();
    const defaultAgent = orgAgents[0]?.name ?? "Repairo Service Agent";
    setActiveAgentName(defaultAgent);
    setChatTurns(getInitialChatTurns());
    setLoginStep("none");
    setPendingEmail("");
    setActivePane("agents");
    setStatusMessage(`Signed in as ${session.email} (${session.organizationName}) · ${orgAgents.length} agents loaded.`);
  }

  function handleLoginInputSubmit(submittedValue: string): void {
    const trimmed = submittedValue.trim();
    if (loginStep === "email") {
      const chosenEmail = trimmed.length > 0 ? trimmed : "you@repairo.in";
      setPendingEmail(chosenEmail);
      setLoginStep("password");
      setStatusMessage(`Signing in as ${chosenEmail}. Enter password.`);
      return;
    }

    if (loginStep === "password") {
      if (trimmed.length === 0) {
        setStatusMessage("Password cannot be empty. Enter password or press Esc.");
        return;
      }
      completeLogin(pendingEmail, trimmed);
    }
  }

  function computeDiffView(): void {
    if (!requireAuthGate()) {
      return;
    }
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
    if (!requireAuthGate()) {
      return;
    }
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
    const parts = commandText.trim().split(" ").filter((part) => part.length > 0);
    const command = (parts[0] ?? "").toLowerCase();
    const firstArgument = parts[1] ?? "";
    const secondArgument = parts[2] ?? "";
    setStatusMessage(undefined);

    if (command === "/home") {
      setActivePane("home");
      return;
    }
    if (command === "/help") {
      setActivePane("help");
      return;
    }
    if (command === "/whoami") {
      setActivePane("account");
      return;
    }
    if (command === "/login") {
      if (firstArgument.length > 0 && secondArgument.length > 0) {
        completeLogin(firstArgument, secondArgument);
        return;
      }
      if (firstArgument.length > 0) {
        setPendingEmail(firstArgument);
        setLoginStep("password");
        setActivePane("account");
        setStatusMessage(`Signing in as ${firstArgument}. Enter password.`);
        return;
      }
      setLoginStep("email");
      setActivePane("account");
      setStatusMessage("Enter your Kipps email (or press Enter for you@repairo.in).");
      return;
    }
    if (command === "/logout") {
      signOutSession();
      setActiveAgentName("");
      setChatTurns([]);
      setActivePane("home");
      setStatusMessage("Signed out.");
      return;
    }
    if (command === "/quit" || command === "/exit") {
      exit();
      return;
    }

    if (!requireAuthGate()) {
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

    setStatusMessage(`Unknown command: ${command}. Type / to see available commands.`);
  }

  function handleSendChatMessage(messageText: string): void {
    if (!requireAuthGate()) {
      return;
    }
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

  const windowTooSmall = terminalSize.columns < 45 || terminalSize.rows < 14;
  const frameHeight = Math.max(8, terminalSize.rows - 1);

  if (windowTooSmall) {
    return (
      <Box
        width="100%"
        height={frameHeight}
        overflow="hidden"
        flexDirection="column"
        justifyContent="center"
        alignItems="center"
        borderStyle="round"
        borderColor={kippsColors.border}
      >
        <Text wrap="truncate" color={kippsColors.accent}>
          kipps ●
        </Text>
        <Text wrap="truncate" color={kippsColors.muted}>
          Window too small ({terminalSize.columns}x{terminalSize.rows}) — zoom out slightly
        </Text>
      </Box>
    );
  }

  return (
    <Box
      width="100%"
      height={frameHeight}
      overflow="hidden"
      flexDirection="column"
      borderStyle="round"
      borderColor={kippsColors.border}
    >
      <Header
        signedIn={authenticated}
        organizationName={account.organizationName}
        userEmail={account.email}
        activePane={activePane}
      />

      <Box flexDirection="column" flexGrow={1} overflow="hidden">
        {activePane === "home" ? (
          <HomePane
            terminalWidth={Math.max(40, terminalSize.columns - 2)}
            signedIn={authenticated}
            organizationName={account.organizationName}
            userEmail={account.email}
            activeAgentName={activeAgentName}
            activeAgentModel={activeAgentModel}
            statusMessage={statusMessage}
          />
        ) : null}
        {activePane === "agents" && authenticated ? (
          <AgentsPane
            promptEmpty={promptEmpty}
            onSelectAgentForChat={handleSelectAgent}
            statusMessage={statusMessage}
          />
        ) : null}
        {activePane === "campaigns" && authenticated ? <CampaignsPane promptEmpty={promptEmpty} /> : null}
        {activePane === "contacts" && authenticated ? <ContactsPane promptEmpty={promptEmpty} /> : null}
        {activePane === "traces" && authenticated ? (
          <TracesPane streamEnabled={streamTraces} promptEmpty={promptEmpty} />
        ) : null}
        {activePane === "chat" && authenticated ? <ChatPane agentName={activeAgentName} turns={chatTurns} /> : null}
        {activePane === "templates" && authenticated ? (
          <TemplatesPane promptEmpty={promptEmpty} statusMessage={statusMessage} />
        ) : null}
        {activePane === "doctor" && authenticated ? <DoctorPane /> : null}
        {activePane === "diff" && authenticated ? (
          <DiffPane changes={diffChanges} sourceLabel={diffSource} />
        ) : null}
        {activePane === "apply" && authenticated ? (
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
        onLoginInputSubmit={handleLoginInputSubmit}
        loginStep={loginStep}
        signedIn={authenticated}
        activeAgentName={activeAgentName}
        activeAgentModel={activeAgentModel}
        focused={true}
      />
    </Box>
  );
}
