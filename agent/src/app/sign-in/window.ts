import path from 'node:path';
import { app, BrowserWindow, ipcMain } from 'electron';
import { createApi } from '../../core/api.ts';
import { getDeviceId } from '../../core/device-id.ts';
import { createSignIn } from '../../core/sign-in/flow.ts';
import { errorMessage } from '../../core/sign-in/messages.ts';

const nextScreen = {
  'sign-in': 'Please sign in.',
  'change-password': 'Signed in. Next: change your temporary password (screen not built yet).',
  notice: 'Signed in. Next: the monitoring notice (screen not built yet).',
  'signed-in': 'You are signed in.',
};

export function openSignInWindow(): void {
  const api = createApi(process.env.SHEPHERD_API_URL ?? 'http://localhost:8000');
  const flow = createSignIn(api, getDeviceId(path.join(app.getPath('userData'), 'device-id')));

  ipcMain.handle('sign-in', async (_event, email: unknown, password: unknown) => {
    if (typeof email !== 'string' || typeof password !== 'string') return 'Enter your email and password.';
    try {
      return nextScreen[await flow.signIn(email, password)];
    } catch (error) {
      return errorMessage(error);
    }
  });

  const window = new BrowserWindow({
    width: 420,
    height: 480,
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(import.meta.dirname, 'preload.cjs') },
  });
  void window.loadFile(path.join(app.getAppPath(), 'src', 'app', 'sign-in', 'sign-in.html'));
}