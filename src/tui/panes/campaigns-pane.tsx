import { Box, Text, useInput } from "ink";
import { useState } from "react";
import { listCampaigns, startCampaign } from "../../kipps-client/kipps-client.js";
import type { CampaignResource } from "../../resources/campaign-schema.js";
import { getStatusColor, kippsColors } from "../../theme.js";
import { KeybindingsFooter } from "../components/keybindings-footer.js";
import { Table, type TableColumn } from "../components/table.js";
import { WorkflowGraph } from "../components/workflow-graph.js";

export interface CampaignsPaneProps {
  promptEmpty: boolean;
}

const campaignColumns: Array<TableColumn<CampaignResource>> = [
  { key: "name", title: "CAMPAIGN", getValue: (campaign) => campaign.name },
  {
    key: "status",
    title: "STATUS",
    getValue: (campaign) => campaign.status,
    getColor: (campaign) => getStatusColor(campaign.status),
  },
  { key: "leads", title: "LEADS", getValue: (campaign) => String(campaign.leadsToday) },
  { key: "saved", title: "SAVED", getValue: (campaign) => String(campaign.savedCount) },
  { key: "errors", title: "ERRORS", getValue: (campaign) => String(campaign.errorCount) },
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
      <Box flexDirection="column" paddingTop={1}>
        <Table columns={campaignColumns} rows={campaigns} selectedIndex={selectedIndex} />

        {selectedCampaign ? (
          <Box flexDirection="column" paddingX={1} marginTop={1}>
            <Box paddingX={1}>
              <Text color={kippsColors.accent}>● </Text>
              <Text bold color={kippsColors.text}>
                {selectedCampaign.name}
              </Text>
            </Box>
            <WorkflowGraph campaign={selectedCampaign} />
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
