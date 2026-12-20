import { Box, Text, useInput } from "ink";
import { useState } from "react";
import { listTemplates, syncTemplates } from "../../kipps-client/kipps-client.js";
import type { TemplateResource } from "../../resources/template-schema.js";
import { getStatusColor, kippsColors } from "../../theme.js";
import { KeybindingsFooter } from "../components/keybindings-footer.js";
import { Table, type TableColumn } from "../components/table.js";

export interface TemplatesPaneProps {
  promptEmpty: boolean;
  statusMessage?: string;
}

const templateColumns: Array<TableColumn<TemplateResource>> = [
  { key: "name", title: "TEMPLATE", getValue: (template) => template.name },
  { key: "category", title: "CATEGORY", getValue: (template) => template.category },
  { key: "language", title: "LANG", getValue: (template) => template.language },
  {
    key: "status",
    title: "STATUS",
    getValue: (template) => template.status,
    getColor: (template) => getStatusColor(template.status),
  },
];

export function TemplatesPane({ promptEmpty, statusMessage }: TemplatesPaneProps) {
  const [templates, setTemplates] = useState<TemplateResource[]>(() => [...listTemplates()]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [localNotice, setLocalNotice] = useState<string | undefined>(undefined);

  const selectedTemplate = templates[selectedIndex];

  useInput(
    (_input, key) => {
      if (key.upArrow) {
        setSelectedIndex(Math.max(0, selectedIndex - 1));
      } else if (key.downArrow) {
        setSelectedIndex(Math.min(Math.max(0, templates.length - 1), selectedIndex + 1));
      } else if (key.return) {
        const updated = syncTemplates();
        setTemplates([...updated]);
        setLocalNotice("Synced templates with Meta (mock): pending templates approved.");
      }
    },
    { isActive: promptEmpty },
  );

  return (
    <Box flexDirection="column" flexGrow={1} justifyContent="space-between">
      <Box flexDirection="column" paddingTop={1}>
        <Table columns={templateColumns} rows={templates} selectedIndex={selectedIndex} />

        {selectedTemplate ? (
          <Box flexDirection="column" paddingX={2} marginTop={1}>
            <Text wrap="truncate">
              <Text color={kippsColors.accent}>● </Text>
              <Text bold color={kippsColors.text}>
                {selectedTemplate.name}
              </Text>{" "}
              <Text color={kippsColors.muted}>({selectedTemplate.status})</Text>
            </Text>
            <Text wrap="truncate" color={kippsColors.muted}>
              {"  "}
              {selectedTemplate.body}
            </Text>
          </Box>
        ) : null}
      </Box>

      <KeybindingsFooter
        statusMessage={statusMessage ?? localNotice}
        hints={[
          { key: "↑↓", action: "move" },
          { key: "⏎", action: "sync with Meta" },
          { key: "/sync", action: "sync" },
        ]}
      />
    </Box>
  );
}
