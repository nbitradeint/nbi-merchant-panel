export type PasswordRule = { id: string; label: string; test: (value: string) => boolean };

// Change the rules here and the checklist, the validation and the server check all follow.
export const passwordRules: PasswordRule[] = [
  { id: "length", label: "At least 10 characters", test: (v) => v.length >= 10 },
  { id: "upper", label: "One uppercase letter", test: (v) => /[A-Z]/.test(v) },
  { id: "lower", label: "One lowercase letter", test: (v) => /[a-z]/.test(v) },
  { id: "number", label: "One number", test: (v) => /\d/.test(v) },
  { id: "special", label: "One special character (@ # $ % & * !)", test: (v) => /[^A-Za-z0-9\s]/.test(v) },
  { id: "space", label: "No spaces", test: (v) => !/\s/.test(v) },
  { id: "max", label: "At most 64 characters", test: (v) => v.length <= 64 },
];

export const isStrongPassword = (value: string) => passwordRules.every((r) => r.test(value));

const LOWER = "abcdefghijkmnpqrstuvwxyz"; // no l, o (look-alikes)
const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ"; // no I, O
const DIGIT = "23456789"; // no 0, 1
const SYMBOL = "@#$%&*!";
const ALL = LOWER + UPPER + DIGIT + SYMBOL;

// Secure random index without modulo bias
function randomIndex(max: number) {
  const limit = Math.floor(0x100000000 / max) * max;
  const buffer = new Uint32Array(1);
  do {
    crypto.getRandomValues(buffer);
  } while (buffer[0] >= limit);
  return buffer[0] % max;
}

const pick = (set: string) => set[randomIndex(set.length)];

export function generatePassword(length = 12) {
  const chars = [pick(LOWER), pick(UPPER), pick(DIGIT), pick(SYMBOL)];
  while (chars.length < length) chars.push(pick(ALL));
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}