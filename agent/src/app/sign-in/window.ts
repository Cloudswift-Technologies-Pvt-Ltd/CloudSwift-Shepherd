import { hostname } from 'node:os';
import path from 'node:path';
import { app, BrowserWindow, ipcMain } from 'electron';
import { createApi } from '../../core/api.ts';
import { getDeviceId } from '../../core/device-id.ts';
import { createSignIn } from '../../core/sign-in/flow.ts';
import { errorMessage, EXPIRED_MESSAGE, OUTDATED_MESSAGE } from '../../core/sign-in/messages.ts';
import type { Step } from '../../core/sign-in/next-step.ts';
import { NOTICE_SECTIONS, NOTICE_VERSION } from '../../core/sign-in/notice.ts';
import { keepOnline } from '../../core/sign-in/online.ts';
import { passwordProblems } from '../../core/sign-in/password.ts';

const messages: Record<Step, string> = {
  'sign-in': 'Please sign in.',
  'change-password': 'Please change your temporary password.',
  notice: 'Please read the monitoring notice.',
  'signed-in': 'You are signed in.',
};

const pages: Partial<Record<Step, string>> = {
  'sign-in': 'sign-in.html',
  'change-password': 'change-password.html',
  notice: 'notice.html',
  'signed-in': 'signed-in.html',
};

// Sets the app up once, and returns a function that opens the window.
export function setUpSignIn(): () => void {
  const api = createApi(process.env.SHEPHERD_API_URL ?? 'http://localhost:8000');
  const flow = createSignIn(api, getDeviceId(path.join(app.getPath('userData'), 'device-id')), NOTICE_VERSION, hostname());

  let window: BrowserWindow | undefined;

  // The message is passed to the new page, because the old one is replaced.
  const show = (step: Step, message = '') => {
    const page = pages[step];
    if (page) {
      void window?.loadFile(path.join(app.getAppPath(), 'src', 'app', 'sign-in', page), { query: { message } });
    }
  };

  function open(): void {
    if (window) {
      window.show();
      window.focus();
      return;
    }
    window = new BrowserWindow({
      width: 460,
      height: 640,
      autoHideMenuBar: true,
      webPreferences: { preload: path.join(import.meta.dirname, 'preload.cjs') },
    });
    window.on('closed', () => (window = undefined));
    show(flow.step());
  }

  const online = keepOnline(flow, hostname(), app.getVersion(), (step) => show(step, EXPIRED_MESSAGE));
  let signedInEmail = '';

  // Runs one action, then moves to whichever screen comes next.
  async function move(action: () => Promise<Step>): Promise<string> {
    const before = flow.step();
    try {
      const step = await action();
      online.update(step);
      if (step !== before) show(step);
      return messages[step];
    } catch (error) {
      online.update(flow.step());
      const message = errorMessage(error);
      if (flow.step() !== before) show(flow.step(), message);
      return message;
    }
  }

  ipcMain.handle('sign-in', (_event, email: unknown, password: unknown) => {
    if (typeof email !== 'string' || typeof password !== 'string') return 'Enter your email and password.';
    signedInEmail = email;
    return move(() => flow.signIn(email, password));
  });

  ipcMain.handle('change-password', (_event, current: unknown, next: unknown) => {
    if (typeof current !== 'string' || typeof next !== 'string') return 'Fill in all the boxes.';
    const problems = passwordProblems(next, current, signedInEmail);
    if (problems.length > 0) return problems.join('\n');
    return move(() => flow.changePassword(current, next));
  });

  ipcMain.handle('get-notice', () => ({
    version: NOTICE_VERSION,
    sections: NOTICE_SECTIONS,
    blocked: flow.isOutdated() ? OUTDATED_MESSAGE : '',
  }));

  // An installed app must not record agreement to a draft notice.
  ipcMain.handle('accept-notice', () => {
    if (app.isPackaged && NOTICE_VERSION.endsWith('-draft')) return 'This notice is not approved yet. Please contact your admin.';
    return move(() => flow.acceptNotice());
  });

  ipcMain.handle('decline-notice', () => move(() => flow.signOut()));

  ipcMain.handle('sign-out', () => move(() => flow.signOut()));

  return open;
}
