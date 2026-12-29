// Plain-English messages for sign-in errors.
import { ApiError } from '../api.ts';

export function errorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return 'Could not reach the server. Check your internet and try again.';
  if (error.code === 'invalid_credentials') return 'Wrong email or password.';
  if (error.code === 'account_locked') return 'Your account is locked. Please contact your admin.';
  if (error.code === 'weak_password') return 'That password is too weak or too common. Try another.';
  return 'Something went wrong. Please try again.';
}