import { render } from "ink";
import { stdout } from "node:process";
import { createElement } from "react";
import { App } from "../tui/app.js";
import type { PaneName } from "../tui/components/header.js";

const validPanes: PaneName[] = [
  "home",
  "agents",
  "campaigns",
  "contacts",
  "traces",
  "chat",
  "templates",
  "doctor",
  "diff",
  "apply",
  "account",
  "help",
];

export async function runUiCommand(argumentsList: string[]): Promise<void> {
  const requestedPane = argumentsList[0] as PaneName | undefined;
  const initialPane = requestedPane && validPanes.includes(requestedPane) ? requestedPane : "home";

  stdout.write("\x1B[?1049h\x1B[2J\x1B[H");
  let clearInkFrame: (() => void) | undefined;

  const instance = render(
    createElement(App, {
      initialPane,
      onClearScreen: () => {
        if (clearInkFrame) {
          clearInkFrame();
        }
      },
    }),
  );
  clearInkFrame = () => instance.clear();

  try {
    await instance.waitUntilExit();
  } finally {
    stdout.write("\x1B[?1049l");
  }
}
