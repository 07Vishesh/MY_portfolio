export const limits = {
  name: 100,
  email: 254,
  subject: 140,
  message: 4000,
} as const;
export function validContactEmail(email: string) {
  return /^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/.test(email);
}
