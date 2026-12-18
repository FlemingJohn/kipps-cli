import { getAccountSummary } from "../kipps-client/kipps-client.js";
import { kippsColors } from "../theme.js";
import { formatResultTable, paintText, writeTableLines } from "./terminal-box.js";

export function runWhoamiCommand(writeLine: (line: string) => void = console.log): void {
  const account = getAccountSummary();
  if (account.email.length === 0) {
    writeTableLines(
      formatResultTable([
        { field: "status", value: paintText("Not signed in", kippsColors.warning) },
        { field: "next", value: "Run `kipps login`" },
      ]),
      writeLine,
    );
    return;
  }

  const lines = formatResultTable([
    { field: "email", value: paintText(account.email, kippsColors.text) },
    { field: "organization", value: paintText(account.organizationName, kippsColors.accent) },
    {
      field: "dashboard token",
      value: account.accessToken.length > 0 ? paintText("active", kippsColors.success) : paintText("not set", kippsColors.warning),
    },
    {
      field: "api key",
      value: account.apiKeyPresent ? paintText("present", kippsColors.success) : paintText("missing", kippsColors.danger),
    },
  ]);
  writeTableLines(lines, writeLine);
}
