// Decides which screen the employee should see.

export type Step = 'sign-in' | 'change-password' | 'notice' | 'signed-in';

export interface Session {
  signedIn: boolean;
  mustChangePassword: boolean;
  acceptedNoticeVersion: string | null;
}

export function nextStep(session: Session, currentNoticeVersion: string): Step {
  if (!session.signedIn) return 'sign-in';
  if (session.mustChangePassword) return 'change-password';
  if (session.acceptedNoticeVersion !== currentNoticeVersion) return 'notice';
  return 'signed-in';
}