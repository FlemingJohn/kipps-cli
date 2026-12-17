import { Box, Text, useInput } from "ink";
import { useState } from "react";
import { listCampaigns, startCampaign } from "../../kipps-client/kipps-client.js";
import type { CampaignResource } from "../../resources/campaign-schema.js";
import { KeybindingsFooter } from "../components/keybindings-footer.js";
import { Table, type TableColumn } from "../components/table.js";
import { WorkflowGraph } from "../components/workflow-graph.js";

export interface CampaignsPaneProps {
  promptEmpty: boolean;
}

const campaignColumns: Array<TableColumn<CampaignResource>> = [
  { key: "name", title: "CAMPAIGN", width: 32, getValue: (campaign) => campaign.name },
  {
    key: "status",
    title: "STATUS",
    width: 12,
    getValue: (campaign) => campaign.status,
    getColor: (campaign) => (campaign.status === "running" ? "green" : "yellow"),
  },
  { key: "leads", title: "LEADS TODAY", width: 13, getValue: (campaign) => String(campaign.leadsToday) },
  { key: "saved", title: "SAVED", width: 10, getValue: (campaign) => String(campaign.savedCount) },
  { key: "errors", title: "ERRORS", width: 10, getValue: (campaign) => String(campaign.errorCount) },
];

export function CampaignsPane({ promptEmpty }: CampaignsPaneProps) {
  const [campaigns, setCampaigns] = useState<CampaignResource[]>(() => [...listCampaigns()]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | undefined>(undefined);

  const selectedCampaign = campaigns[selectedIndex];

  useInput(
    (_input, key) => {
      if (key.upArrow) {
        setSelectedIndex(Math.max(0, selectedIndex - 1));
      } else if (key.downArrow) {
        setSelectedIndex(Math.min(Math.max(0, campaigns.length - 1), selectedIndex + 1));
      } else if (key.return && selectedCampaign) {
        startCampaign(selectedCampaign.uuid);
        setCampaigns([...listCampaigns()]);
        setStatusMessage(`Started campaign ${selectedCampaign.name}.`);
      }
    },
    { isActive: promptEmpty },
  );

  return (
    <Box flexDirection="column" flexGrow={1} justifyContent="space-between">
      <Box flexDirection="column">
        <Box paddingY={1}>
          <Table columns={campaignColumns} rows={campaigns} selectedIndex={selectedIndex} />
        </Box>

        {selectedCampaign ? (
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
            <Box justifyContent="space-between">
              <Text bold color="#F8FAFC">
                <Text color="#C47DFF">● </Text>
                {selectedCampaign.name}
              </Text>
              <Text color={selectedCampaign.status === "running" ? "green" : "yellow"}>
                status: {selectedCampaign.status}
              </Text>
            </Box>
            <WorkflowGraph campaign={selectedCampaign} />
            <Text color="gray">
              leads today: {selectedCampaign.leadsToday}    saved: {selectedCampaign.savedCount}    errors:{" "}
              {selectedCampaign.errorCount}
            </Text>
          </Box>
        ) : null}
      </Box>

      <KeybindingsFooter
        statusMessage={statusMessage}
        hints={[
          { key: "↑↓", action: "move" },
          { key: "⏎", action: "start campaign" },
        ]}
      />
    </Box>
  );
}
