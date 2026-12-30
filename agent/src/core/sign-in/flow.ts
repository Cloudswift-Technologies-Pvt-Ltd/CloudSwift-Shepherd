// Connects the screens to the API. Nothing here is saved to disk yet.
import type { createApi } from '../api.ts';
import { nextStep, type Session, type Step } from './next-step.ts';

type Api = ReturnType<typeof createApi>;

const signedOut: Session = { signedIn: false, mustChangePassword: false, acceptedNoticeVersion: null };

export function createSignIn(api: Api, deviceId: string, noticeVersion: string) {
  let session = signedOut;
  let token = '';
  let email = '';

  const step = (): Step => nextStep(session, noticeVersion);

  async function signIn(address: string, password: string): Promise<Step> {
    const result = await api.login(address, password);
    token = result.access_token;
    email = address;
    // Agreement counts only if it was for the same version this app shows.
    const accepted = !result.consent_required && result.policy_version === noticeVersion;
    session = {
      signedIn: true,
      mustChangePassword: result.must_change_password,
      acceptedNoticeVersion: accepted ? noticeVersion : null,
    };
    return step();
  }

  return {
    step,
    signIn,
    heartbeat: (hostname: string, appVersion: string) => api.heartbeat(token, deviceId, hostname, appVersion),
    // The server no longer accepts the token, so forget it.
    expire(): Step {
      session = signedOut;
      token = '';
      return step();
    },
    async changePassword(current: string, next: string): Promise<Step> {
      await api.changePassword(token, current, next);
      // Sign in again, so it works whether or not the old token stays valid.
      return signIn(email, next);
    },
    async acceptNotice(): Promise<Step> {
      await api.consent(token, deviceId, noticeVersion);
      session = { ...session, acceptedNoticeVersion: noticeVersion };
      return step();
    },
    async signOut(): Promise<Step> {
      const old = token;
      // Forget everything first, so a network error cannot leave us signed in.
      session = signedOut;
      token = '';
      email = '';
      if (old) await api.logout(old);
      return step();
    },
  };
}
