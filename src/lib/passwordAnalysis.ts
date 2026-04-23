// Password strength analysis utilities

const COMMON_PASSWORDS = new Set([
  "password", "123456", "12345678", "qwerty", "abc123", "password1",
  "111111", "iloveyou", "admin", "welcome", "monkey", "letmein",
  "dragon", "sunshine", "princess", "football", "baseball", "shadow",
  "master", "michael", "superman", "batman", "trustno1", "hello",
  "freedom", "whatever", "qazwsx", "passw0rd", "starwars",
]);

const COMMON_PATTERNS = [
  /^(.)\1+$/, // all same char
  /^(012|123|234|345|456|567|678|789|890)+/,
  /^(abc|bcd|cde|def|efg|fgh|ghi|hij|ijk|jkl|klm|lmn|mno|nop|opq|pqr|qrs|rst|stu|tuv|uvw|vwx|wxy|xyz)+/i,
  /^qwerty/i,
  /^asdf/i,
];

export interface StrengthResult {
  score: number; // 0..100
  label: "Very Weak" | "Weak" | "Fair" | "Strong" | "Very Strong";
  color: string;
  entropy: number;
  crackTime: string;
  feedback: string[];
  checks: {
    length: boolean;
    lowercase: boolean;
    uppercase: boolean;
    digits: boolean;
    symbols: boolean;
    noCommon: boolean;
    noPattern: boolean;
  };
}

export function analyzePassword(pw: string): StrengthResult {
  const length = pw.length;
  const hasLower = /[a-z]/.test(pw);
  const hasUpper = /[A-Z]/.test(pw);
  const hasDigit = /[0-9]/.test(pw);
  const hasSymbol = /[^a-zA-Z0-9]/.test(pw);

  const isCommon = COMMON_PASSWORDS.has(pw.toLowerCase());
  const hasPattern = COMMON_PATTERNS.some((r) => r.test(pw));

  let pool = 0;
  if (hasLower) pool += 26;
  if (hasUpper) pool += 26;
  if (hasDigit) pool += 10;
  if (hasSymbol) pool += 32;
  if (pool === 0) pool = 1;

  const entropy = length === 0 ? 0 : length * Math.log2(pool);

  let score = 0;
  if (length >= 8) score += 20;
  if (length >= 12) score += 15;
  if (length >= 16) score += 10;
  if (hasLower) score += 8;
  if (hasUpper) score += 10;
  if (hasDigit) score += 10;
  if (hasSymbol) score += 15;
  if (!isCommon) score += 7;
  if (!hasPattern) score += 5;
  if (isCommon) score = Math.min(score, 15);
  if (hasPattern) score = Math.min(score, 30);
  score = Math.max(0, Math.min(100, score));

  const feedback: string[] = [];
  if (length < 8) feedback.push("Use at least 8 characters (12+ recommended).");
  if (!hasUpper) feedback.push("Add uppercase letters.");
  if (!hasLower) feedback.push("Add lowercase letters.");
  if (!hasDigit) feedback.push("Include numbers.");
  if (!hasSymbol) feedback.push("Add special symbols (!@#$…).");
  if (isCommon) feedback.push("This is a commonly used password — avoid it.");
  if (hasPattern) feedback.push("Avoid predictable patterns like '123' or 'qwerty'.");
  if (feedback.length === 0) feedback.push("Excellent! This password looks strong.");

  // Crack time at 1e10 guesses/sec (offline GPU attack)
  const guesses = Math.pow(2, entropy);
  const seconds = guesses / 1e10;
  const crackTime = humanizeTime(seconds);

  let label: StrengthResult["label"] = "Very Weak";
  let color = "hsl(var(--danger))";
  if (score >= 80) { label = "Very Strong"; color = "hsl(var(--success))"; }
  else if (score >= 60) { label = "Strong"; color = "hsl(var(--primary))"; }
  else if (score >= 40) { label = "Fair"; color = "hsl(var(--warning))"; }
  else if (score >= 20) { label = "Weak"; color = "hsl(var(--accent))"; }

  return {
    score, label, color, entropy, crackTime, feedback,
    checks: {
      length: length >= 8,
      lowercase: hasLower,
      uppercase: hasUpper,
      digits: hasDigit,
      symbols: hasSymbol,
      noCommon: !isCommon,
      noPattern: !hasPattern,
    },
  };
}

function humanizeTime(seconds: number): string {
  if (!isFinite(seconds)) return "∞";
  if (seconds < 1e-3) return "instant";
  if (seconds < 1) return `${(seconds * 1000).toFixed(0)} ms`;
  if (seconds < 60) return `${seconds.toFixed(1)} seconds`;
  if (seconds < 3600) return `${(seconds / 60).toFixed(1)} minutes`;
  if (seconds < 86400) return `${(seconds / 3600).toFixed(1)} hours`;
  if (seconds < 31536000) return `${(seconds / 86400).toFixed(1)} days`;
  const years = seconds / 31536000;
  if (years < 1e3) return `${years.toFixed(1)} years`;
  if (years < 1e6) return `${(years / 1e3).toFixed(1)} thousand years`;
  if (years < 1e9) return `${(years / 1e6).toFixed(1)} million years`;
  if (years < 1e12) return `${(years / 1e9).toFixed(1)} billion years`;
  return `${years.toExponential(1)} years`;
}
