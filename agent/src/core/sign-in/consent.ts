// Consent rule: nothing is recorded until the current notice is accepted.
// Shift and break rules are separate and must be checked too.
import { nextStep, type Session } from './next-step.ts';

export function hasConsent(session: Session, currentNoticeVersion: string): boolean {
  return nextStep(session, currentNoticeVersion) === 'signed-in';
}