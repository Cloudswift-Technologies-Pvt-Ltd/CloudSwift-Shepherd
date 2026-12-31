// Connects the screens to the API. Nothing here is saved to disk yet.
import { ApiError, type createApi } from '../api.ts';
import { nextStep, type Session, type Step } from './next-step.ts';

type Api = ReturnType<typeof createApi>;

// The server has a different notice version from the one this app can show.
export class OutdatedNoticeError extends Error {}
// The password was changed, but signing in with it did not work.
export class SignInAgainError extends Error {}

export function isExpired(error: unknown): boolean {
  return error instanceof ApiError && (error.code === 'token_expired' || error.code === 'invalid_token');
}

const signedOut: Session = { signedIn: false, mustChangePassword: false, acceptedNoticeVersion: null };

export function createSignIn(api: Api, deviceId: string, noticeVersion: string, laptopName: string) {
  let session = signedOut;
  let token = '';
  let email = '';
  let outdated = false;

  const step = (): Step => nextStep(session, noticeVersion);

  // Forgets the login, because the server no longer accepts it.
  function expire(): Step {
    session = signedOut;
    token = '';
    return step();
  }

  async function withLogin<T>(call: () => Promise<T>): Promise<T> {
    try {
      return await call();
    } catch (error) {
      if (isExpired(error)) expire();
      throw error;
    }
  }

  async function signIn(address: string, password: string): Promise<Step> {
    const result = await api.login(address, password, deviceId);
    token = result.access_token;
    email = address;
    // Agreement counts only if it was for the same version this app shows.
    outdated = result.policy_version !== noticeVersion;
    const accepted = !result.consent_required && !outdated;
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
    expire,
    isOutdated: () => outdated,
    async changePassword(current: string, next: string): Promise<Step> {
      await withLogin(() => api.changePassword(token, current, next));
      // Sign in again, because the server cancels the old token.
      try {
        return await signIn(email, next);
      } catch {
        expire();
        throw new SignInAgainError();
      }
    },
    async acceptNotice(): Promise<Step> {
      if (outdated) throw new OutdatedNoticeError();
      const used = token;
      await withLogin(() => api.consent(used, deviceId, laptopName, noticeVersion));
      // Ignore the reply if the person signed out while we were waiting.
      if (token === used) session = { ...session, acceptedNoticeVersion: noticeVersion };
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
