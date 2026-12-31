// Rules for the new password at first login. The API must enforce the same rules.

export const MIN_LENGTH = 15;
export const MAX_LENGTH = 128;

export function passwordProblems(next: string, temporary: string, email: string): string[] {
  const problems: string[] = [];
  const length = [...next].length;
  const name = email.split('@')[0]?.toLowerCase() ?? '';

  if (length < MIN_LENGTH) problems.push(`Use at least ${MIN_LENGTH} characters.`);
  if (length > MAX_LENGTH) problems.push(`Use no more than ${MAX_LENGTH} characters.`);
  if (!/\p{Lu}/u.test(next)) problems.push('Include at least one capital letter.');
  if (next === temporary) problems.push('Choose a password different from the temporary one.');
  // Very short names, such as hr, appear inside ordinary words.
  if ([...name].length >= 4 && next.toLowerCase().includes(name)) problems.push('Do not include your email name.');

  return problems;
}