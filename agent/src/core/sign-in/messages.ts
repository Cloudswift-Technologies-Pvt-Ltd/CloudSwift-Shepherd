// Plain-English messages for sign-in errors.
import { ApiError } from '../api.ts';
import { isExpired, OutdatedNoticeError, SignInAgainError } from './flow.ts';

export const EXPIRED_MESSAGE = 'Your sign-in has expired. Please sign in again.';
export const OUTDATED_MESSAGE = 'The notice has changed. Please update the app before you agree.';

export function errorMessage(error: unknown): string {
  if (error instanceof OutdatedNoticeError) return OUTDATED_MESSAGE;
  if (error instanceof SignInAgainError) return 'Your password was changed. Please sign in with the new password.';
  if (isExpired(error)) return EXPIRED_MESSAGE;
  if (!(error instanceof ApiError)) return 'Could not reach the server. Check your internet and try again.';
  if (error.code === 'invalid_credentials') return 'Wrong email or password.';
  if (error.code === 'account_locked') return 'Your account is locked. Please contact your admin.';
  if (error.code === 'weak_password') return 'That password is too weak or too common. Try another.';
  return 'Something went wrong. Please try again.';
}