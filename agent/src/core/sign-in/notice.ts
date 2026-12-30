// The employee notice, from docs/privacy.md. Change the text and version only here.
// A new version makes every employee agree again.

export const NOTICE_VERSION = '0.1-draft';

export const NOTICE_SECTIONS: { title: string; lines: string[] }[] = [
  {
    title: 'CloudSwift uses Shepherd to record shifts, attendance and work activity.',
    lines: [],
  },
  {
    title: 'What is recorded',
    lines: [
      'Only between Start shift and the end of your shift:',
      'When you start and finish, and your breaks with their reasons',
      'Whether the laptop is active, idle or locked',
      'Which app is in front, and for how long',
      "Your explanations for gaps, and your manager's answers",
      'We also keep the app version and when your laptop last connected.',
    ],
  },
  {
    title: 'What is never recorded',
    lines: [
      'What you type, your screen, camera, microphone, messages, emails, files or web pages.',
      'Nothing is recorded during breaks or outside your shift.',
    ],
  },
  {
    title: 'Your choices',
    lines: [
      'The icon near the clock always shows whether monitoring is on',
      'You can see your own records and who has viewed them',
      'You can explain gaps and ask for a mistake to be corrected',
      "If you don't agree, talk to [name]. [Explain the other way to record your hours]",
    ],
  },
  {
    title: 'Who can see it',
    lines: ['You, your manager and Shepherd admins. Every time someone else views your data, it is logged.'],
  },
  {
    title: 'How it is used',
    lines: [
      'To record hours and attendance. A person always talks to you before any decision.',
      "Idle time alone is never treated as proof that you weren't working.",
    ],
  },
  {
    title: 'How long it is kept',
    lines: ['Detailed activity: 14 days. Daily totals: [period]. Then it is deleted automatically.'],
  },
  { title: 'Questions or complaints', lines: ['[Name, email and phone]'] },
];
