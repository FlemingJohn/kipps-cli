import { Box, Text, useInput } from "ink";
import { useState } from "react";
import { listTemplates, syncTemplates } from "../../kipps-client/kipps-client.js";
import type { TemplateResource } from "../../resources/template-schema.js";
import { KeybindingsFooter } from "../components/keybindings-footer.js";
import { Table, type TableColumn } from "../components/table.js";

export interface TemplatesPaneProps {
  promptEmpty: boolean;
  statusMessage?: string;
}

const templateColumns: Array<TableColumn<TemplateResource>> = [
  { key: "name", title: "TEMPLATE", width: 26, getValue: (template) => template.name },
  { key: "category", title: "CATEGORY", width: 15, getValue: (template) => template.category },
  { key: "language", title: "LANG", width: 8, getValue: (template) => template.language },
  {
    key: "status",
    title: "STATUS",
    width: 12,
    getValue: (template) => template.status,
    getColor: (template) => {
      if (template.status === "approved") {
        return "green";
      }
      if (template.status === "pending") {
        return "yellow";
      }
      return "red";
    },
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
      <Box flexDirection="column">
        <Box paddingY={1}>
          <Table columns={templateColumns} rows={templates} selectedIndex={selectedIndex} />
        </Box>

        {selectedTemplate ? (
          <Box
            flexDirection="column"
            paddingX={1}
            paddingY={1}
            borderStyle="single"
            borderBottom={false}
            borderLeft={false}
            borderRight={false}
            borderColor="#4B5563"
          >
            <Text bold color="#F8FAFC">
              <Text color="#C47DFF">● </Text>
              {selectedTemplate.name} ({selectedTemplate.status})
            </Text>
            <Text color="gray">{selectedTemplate.body}</Text>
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
