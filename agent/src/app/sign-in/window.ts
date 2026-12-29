
import path from 'node:path';
import { app, BrowserWindow, ipcMain } from 'electron';
import { createApi } from '../../core/api.ts';
import { getDeviceId } from '../../core/device-id.ts';
import { createSignIn } from '../../core/sign-in/flow.ts';
import { errorMessage } from '../../core/sign-in/messages.ts';
import { passwordProblems } from '../../core/sign-in/password.ts';

const nextScreen = {
  'sign-in': 'Please sign in.',
  'change-password': 'Please change your temporary password.',
  notice: 'Signed in. Next: the monitoring notice (screen not built yet).',
  'signed-in': 'You are signed in.',
};

export function openSignInWindow(): void {
  const api = createApi(process.env.SHEPHERD_API_URL ?? 'http://localhost:8000');
  const flow = createSignIn(api, getDeviceId(path.join(app.getPath('userData'), 'device-id')));

  const window = new BrowserWindow({
    width: 420,
    height: 560,
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(import.meta.dirname, 'preload.cjs') },
  });
  const show = (page: string) => void window.loadFile(path.join(app.getAppPath(), 'src', 'app', 'sign-in', page));
  let signedInEmail = '';

  ipcMain.handle('sign-in', async (_event, email: unknown, password: unknown) => {
    if (typeof email !== 'string' || typeof password !== 'string') return 'Enter your email and password.';
    try {
      const step = await flow.signIn(email, password);
      signedInEmail = email;
      if (step === 'change-password') show('change-password.html');
      return nextScreen[step];
    } catch (error) {
      return errorMessage(error);
    }
  });

  ipcMain.handle('change-password', async (_event, current: unknown, next: unknown) => {
    if (typeof current !== 'string' || typeof next !== 'string') return 'Fill in all the boxes.';
    const problems = passwordProblems(next, current, signedInEmail);
    if (problems.length > 0) return problems.join('\n');
    try {
      return nextScreen[await flow.changePassword(current, next)];
    } catch (error) {
      return errorMessage(error);
    }
  });

  show('sign-in.html');
}
