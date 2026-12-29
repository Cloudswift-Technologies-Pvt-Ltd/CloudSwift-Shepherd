import { app } from 'electron';
import { setUpSignIn } from './sign-in/window.ts';
import { createTray } from './tray.ts';

// One copy per signed-in user.
if (app.requestSingleInstanceLock()) {
  app.whenReady().then(() => {
    const open = setUpSignIn();
    createTray(open);
    open();
  });
  // Closing the window must not close the tray icon.
  app.on('window-all-closed', () => {});
} else {
  app.quit();
}