// Calls to the Shepherd API for sign-in, heartbeat and consent.

export interface LoginResult {
  access_token: string;
  token_type: 'bearer';
  expires_at: string;
  must_change_password: boolean;
  role: string;
  consent_required: boolean;
  policy_version: string;
}

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code = '') {
    super(`API request failed with status ${status}`);
    this.status = status;
    this.code = code;
  }
}

export function createApi(baseUrl: string, send: typeof fetch = fetch) {
  const url = new URL(baseUrl);
  if (url.protocol !== 'https:' && url.hostname !== 'localhost') {
    throw new Error('The API address must use https.');
  }

  async function post(path: string, body?: object, token?: string): Promise<unknown> {
    const headers: Record<string, string> = {};
    if (body) headers['Content-Type'] = 'application/json';
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const response = await send(new URL(path, url), {
      method: 'POST',
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) {
      const reply = (await response.json().catch(() => null)) as { error?: { code?: string } } | null;
      throw new ApiError(response.status, reply?.error?.code);
    }
    return response.status === 204 ? undefined : response.json();
  }

  return {
    login: (email: string, password: string, deviceId: string) =>
      post('/v1/auth/login', { email, password, device_id: deviceId }) as Promise<LoginResult>,
    changePassword: (token: string, current: string, next: string) =>
      post('/v1/auth/change-password', { current_password: current, new_password: next }, token) as Promise<{ ok: boolean }>,
    logout: (token: string) => post('/v1/auth/logout', undefined, token) as Promise<void>,
    heartbeat: (token: string, deviceId: string, hostname: string, appVersion: string) =>
      post('/v1/devices/heartbeat', { device_id: deviceId, hostname, app_version: appVersion }, token) as Promise<{ last_seen_at: string }>,
    consent: (token: string, deviceId: string, hostname: string, policyVersion: string) =>
      post('/v1/devices/consent', { device_id: deviceId, hostname, accepted: true, policy_version: policyVersion }, token) as Promise<{ consented_at: string }>,
  };
}