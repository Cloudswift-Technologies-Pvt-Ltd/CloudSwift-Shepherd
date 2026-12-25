import { app } from "electron";
import { createTray } from "./tray.ts";

// One copy per signed-in user.
if (app.requestSingleInstanceLock()) {
  app.whenReady().then(createTray);
} else {
  app.quit();
}
