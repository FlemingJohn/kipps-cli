import { Box, Text } from "ink";
import type { CampaignResource, WorkflowNode } from "../../resources/campaign-schema.js";

export interface WorkflowGraphProps {
  campaign: CampaignResource;
}

function formatNodeShape(node: WorkflowNode): string {
  if (node.kind === "router") {
    return `[${node.label}]`;
  }
  return `(${node.label})`;
}

export function WorkflowGraph({ campaign }: WorkflowGraphProps) {
  const nodeLookup = new Map(campaign.nodes.map((node) => [node.id, node]));
  const triggerNode = campaign.nodes.find((node) => node.kind === "trigger") ?? campaign.nodes[0];
  if (triggerNode === undefined) {
    return <Text color="gray">Empty workflow.</Text>;
  }

  const firstEdge = campaign.edges.find((edge) => edge.from === triggerNode.id);
  const middleNode = firstEdge ? nodeLookup.get(firstEdge.to) : undefined;
  const branchEdges = middleNode ? campaign.edges.filter((edge) => edge.from === middleNode.id) : [];

  const leftText = `${formatNodeShape(triggerNode)} ──▶ ${middleNode ? formatNodeShape(middleNode) : ""}`;
  const branchPadding = " ".repeat(Math.max(0, leftText.length));

  return (
    <Box flexDirection="column" paddingX={1} paddingY={1}>
      <Box>
        <Text color="cyan">{formatNodeShape(triggerNode)}</Text>
        {middleNode ? (
          <>
            <Text color="gray"> ──▶ </Text>
            <Text bold color="yellow">
              {formatNodeShape(middleNode)}
            </Text>
          </>
        ) : null}
        {branchEdges[0] ? (
          <>
            <Text color="green"> ──{String(branchEdges[0].condition ?? "next")}──▶ </Text>
            <Text color="white">
              {nodeLookup.get(branchEdges[0].to) ? formatNodeShape(nodeLookup.get(branchEdges[0].to)!) : branchEdges[0].to}
            </Text>
          </>
        ) : null}
      </Box>
      {branchEdges.slice(1).map((edge) => {
        const targetNode = nodeLookup.get(edge.to);
        return (
          <Box key={`${edge.from}-${edge.to}`}>
            <Text color="gray">{branchPadding} └─</Text>
            <Text color="red">{String(edge.condition ?? "else")}</Text>
            <Text color="gray">─▶ </Text>
            <Text color="white">{targetNode ? formatNodeShape(targetNode) : edge.to}</Text>
          </Box>
        );
      })}
    </Box>
  );
}
