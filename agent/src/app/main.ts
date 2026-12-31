import { app, dialog } from 'electron';
import { setUpSignIn } from './sign-in/window.ts';
import { createTray } from './tray.ts';

// One copy per signed-in user.
if (app.requestSingleInstanceLock()) {
  app.whenReady().then(() => {
    // The icon comes first, so the app can never run without one.
    let open = (): void => dialog.showErrorBox('Shepherd', 'Shepherd could not start. Please contact your admin.');
    createTray(() => open());
    try {
      open = setUpSignIn();
    } catch (error) {
      console.error(error);
    }
    open();
  });
  // Closing the window must not close the tray icon.
  app.on('window-all-closed', () => {});
} else {
  app.quit();
}