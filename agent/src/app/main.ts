import { app } from 'electron';
import { openSignInWindow } from './sign-in/window.ts';
import { createTray } from './tray.ts';

// One copy per signed-in user.
if (app.requestSingleInstanceLock()) {
  app.whenReady().then(() => {
    createTray();
    openSignInWindow();
  });
  // Closing the window must not close the tray icon.
  app.on('window-all-closed', () => {});
} else {
  app.quit();
}