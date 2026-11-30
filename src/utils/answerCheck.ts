export function normalizeAnswer(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[.,!?;:'"‘’`¿¡()\-—]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

export interface AnswerCheckResult {
  isCorrect: boolean;
  isTypo: boolean;
  matchedAnswer?: string;
}

export function checkTypedAnswer(
  userInput: string,
  acceptedAnswers: string[]
): AnswerCheckResult {
  const normInput = normalizeAnswer(userInput);
  if (!normInput) {
    return { isCorrect: false, isTypo: false };
  }

  for (const candidate of acceptedAnswers) {
    const normCand = normalizeAnswer(candidate);
    if (normInput === normCand) {
      return { isCorrect: true, isTypo: false, matchedAnswer: candidate };
    }
  }

  // Typo tolerance: 1 edit for words >= 4 chars, 2 edits for >= 10 chars
  for (const candidate of acceptedAnswers) {
    const normCand = normalizeAnswer(candidate);
    const maxDist = normCand.length >= 10 ? 2 : normCand.length >= 4 ? 1 : 0;
    if (maxDist > 0 && levenshtein(normInput, normCand) <= maxDist) {
      return { isCorrect: true, isTypo: true, matchedAnswer: candidate };
    }
  }

  return { isCorrect: false, isTypo: false };
}
