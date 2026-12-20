import { Box, Text, useInput } from "ink";
import TextInput from "ink-text-input";
import { useState } from "react";
import { kippsColors } from "../../theme.js";

export interface SlashCommandDefinition {
  name: string;
  description: string;
}

export type LoginStep = "none" | "email" | "password";

export const slashCommands: SlashCommandDefinition[] = [
  { name: "/home", description: "Welcome screen and session status" },
  { name: "/login", description: "Sign in to your Kipps organization" },
  { name: "/logout", description: "Clear current session" },
  { name: "/whoami", description: "Active user and organization" },
  { name: "/agents", description: "Browse org agents and endpoints" },
  { name: "/campaigns", description: "Workflow graphs and runs" },
  { name: "/contacts", description: "Customer contacts and tickets" },
  { name: "/traces", description: "Live agent tool-call tail" },
  { name: "/chat", description: "Chat with the active agent" },
  { name: "/templates", description: "WhatsApp templates and status" },
  { name: "/doctor", description: "Silent-agent health checks" },
  { name: "/diff", description: "Preview resource file changes" },
  { name: "/apply", description: "Apply resource folder changes" },
  { name: "/sync", description: "Sync pending templates" },
  { name: "/clear", description: "Clear chat history" },
  { name: "/help", description: "Commands and CLI reference" },
  { name: "/quit", description: "Exit kipps" },
];

export interface SlashPromptProps {
  value: string;
  onChange: (nextValue: string) => void;
  onRunCommand: (commandText: string) => void;
  onSendMessage: (messageText: string) => void;
  onLoginInputSubmit: (value: string) => void;
  loginStep: LoginStep;
  signedIn: boolean;
  activeAgentName: string;
  activeAgentModel: string;
  focused: boolean;
}

export function filterSlashCommands(queryText: string): SlashCommandDefinition[] {
  const normalized = queryText.trim().toLowerCase();
  if (!normalized.startsWith("/")) {
    return [];
  }
  const commandPart = normalized.split(" ")[0] ?? "/";
  return slashCommands.filter((command) => command.name.startsWith(commandPart));
}

export function SlashPrompt({
  value,
  onChange,
  onRunCommand,
  onSendMessage,
  onLoginInputSubmit,
  loginStep,
  signedIn,
  activeAgentName,
  activeAgentModel,
  focused,
}: SlashPromptProps) {
  const [selectedCommandIndex, setSelectedCommandIndex] = useState(0);
  const matchingCommands = loginStep === "none" ? filterSlashCommands(value) : [];
  const showMenu = focused && loginStep === "none" && value.startsWith("/") && matchingCommands.length > 0;
  const safeIndex = Math.min(selectedCommandIndex, Math.max(0, matchingCommands.length - 1));
  const maximumVisibleItems = 10;
  const windowStart = Math.max(
    0,
    Math.min(safeIndex - Math.floor(maximumVisibleItems / 2), matchingCommands.length - maximumVisibleItems),
  );
  const visibleCommands = matchingCommands.slice(windowStart, windowStart + maximumVisibleItems);

  useInput(
    (_input, key) => {
      if (!showMenu) {
        return;
      }
      if (key.upArrow) {
        setSelectedCommandIndex(Math.max(0, safeIndex - 1));
      } else if (key.downArrow) {
        setSelectedCommandIndex(Math.min(matchingCommands.length - 1, safeIndex + 1));
      } else if (key.tab) {
        const chosen = matchingCommands[safeIndex];
        if (chosen) {
          onChange(chosen.name);
        }
      }
    },
    { isActive: focused && showMenu },
  );

  function handleChange(nextValue: string): void {
    setSelectedCommandIndex(0);
    onChange(nextValue);
  }

  function handleSubmit(submittedText: string): void {
    if (loginStep !== "none") {
      onChange("");
      onLoginInputSubmit(submittedText);
      return;
    }

    const trimmed = submittedText.trim();
    if (trimmed.length === 0) {
      return;
    }

    if (trimmed.startsWith("/")) {
      const commandPart = (trimmed.split(" ")[0] ?? "").toLowerCase();
      const exactMatch = slashCommands.find((command) => command.name === commandPart);
      const highlighted = matchingCommands[safeIndex];
      const commandToRun = exactMatch ? trimmed : highlighted ? highlighted.name : trimmed;
      onChange("");
      setSelectedCommandIndex(0);
      onRunCommand(commandToRun);
      return;
    }

    onChange("");
    onSendMessage(trimmed);
  }

  const promptPrefix = loginStep === "email" ? "Email: " : loginStep === "password" ? "Password: " : "> ";
  const placeholderText =
    loginStep === "email"
      ? "you@repairo.in (Esc to cancel)"
      : loginStep === "password"
        ? "Enter password (Esc to cancel)"
        : signedIn
          ? `Ask ${activeAgentName} or type / for commands...`
          : "Run /login to authenticate, or type / for commands...";

  return (
    <Box flexDirection="column">
      <Box
        paddingX={1}
        borderStyle="single"
        borderLeft={false}
        borderRight={false}
        borderColor={kippsColors.border}
      >
        <Text bold color={kippsColors.accent}>
          {promptPrefix}
        </Text>
        <TextInput
          value={value}
          onChange={handleChange}
          onSubmit={handleSubmit}
          focus={focused}
          mask={loginStep === "password" ? "*" : undefined}
          placeholder={placeholderText}
        />
      </Box>

      {showMenu ? (
        <Box flexDirection="column" paddingX={1} paddingBottom={1}>
          {visibleCommands.map((command, offset) => {
            const actualIndex = windowStart + offset;
            const isSelected = actualIndex === safeIndex;
            return (
              <Box key={command.name}>
                <Text color={isSelected ? kippsColors.accent : kippsColors.muted}>
                  {isSelected ? "▸ " : "  "}
                </Text>
                <Text wrap="truncate" bold={isSelected} color={isSelected ? kippsColors.accent : kippsColors.text}>
                  {command.name.padEnd(14, " ")}
                </Text>
                <Text wrap="truncate" color={isSelected ? kippsColors.text : kippsColors.muted}>
                  {command.description}
                </Text>
              </Box>
            );
          })}
          {matchingCommands.length > maximumVisibleItems ? (
            <Text color={kippsColors.muted}>
              {"  "}showing {windowStart + 1}-{windowStart + visibleCommands.length} of {matchingCommands.length} (↑↓ to scroll)
            </Text>
          ) : null}
        </Box>
      ) : (
        <Box justifyContent="space-between" paddingX={1}>
          <Text wrap="truncate" color={kippsColors.muted}>
            <Text color={kippsColors.accent}>●</Text>{" "}
            {signedIn ? `${activeAgentName} (${activeAgentModel})` : "Not signed in"}
          </Text>
          <Text wrap="truncate" color={kippsColors.muted}>
            {signedIn ? "/help for commands · Ctrl+C to exit" : "/login to connect · /help for commands"}
          </Text>
        </Box>
      )}
    </Box>
  );
}
