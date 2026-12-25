import path from "node:path";
import { app, Menu, Tray } from "electron";

// Kept here, because the icon disappears if the Tray object is garbage collected.
let tray: Tray | undefined;

/** The icon near the clock. It must always show whether monitoring is on. */
export function createTray(): void {
  tray = new Tray(path.join(app.getAppPath(), "assets", "tray-off.png"));
  tray.setToolTip("Shepherd: not monitoring");
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: "Not monitoring", enabled: false },
      { type: "separator" },
      { label: "Exit", click: () => app.quit() },
    ]),
  );
}
