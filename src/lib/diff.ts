export type DiffPart = {
    value: string;
    added?: boolean;
    removed?: boolean;
};

/**
 * Simple word-based diff implementation.
 * Returns an array of parts indicating added, removed, or unchanged text.
 */
export function computeDiff(oldText: string, newText: string): DiffPart[] {
    const oldWords = oldText.split(/\b/); // Split by word boundaries
    const newWords = newText.split(/\b/);

    // Using a simplified LCS (Longest Common Subsequence) approach for text
    // This is not a full Myers diff but sufficient for simple highlighting
    // For production, we might want 'fast-diff' or 'diff-match-patch', but this avoids dependencies

    // Actually, for better results without external deps, let's use a simple sentence/word matcher
    // or just implement a basic O(NM) LCS matrix if strings are short.
    // Given Summary is usually < 500 chars, O(NM) is fine.

    const m = oldWords.length;
    const n = newWords.length;
    const dp: number[][] = Array(m + 1).fill(0).map(() => Array(n + 1).fill(0));

    for (let i = 1; i <= m; i++) {
        for (let j = 1; j <= n; j++) {
            if (oldWords[i - 1] === newWords[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1] + 1;
            } else {
                dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
            }
        }
    }

    const diff: DiffPart[] = [];
    let i = m;
    let j = n;

    while (i > 0 || j > 0) {
        if (i > 0 && j > 0 && oldWords[i - 1] === newWords[j - 1]) {
            diff.unshift({ value: oldWords[i - 1] });
            i--;
            j--;
        } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
            diff.unshift({ value: newWords[j - 1], added: true });
            j--;
        } else if (i > 0 && (j === 0 || dp[i][j - 1] < dp[i - 1][j])) {
            diff.unshift({ value: oldWords[i - 1], removed: true });
            i--;
        }
    }

    // Coalesce adjacent parts
    const coalesced: DiffPart[] = [];
    if (diff.length > 0) {
        let current = diff[0];
        for (let k = 1; k < diff.length; k++) {
            const next = diff[k];
            if (current.added === next.added && current.removed === next.removed) {
                current.value += next.value;
            } else {
                coalesced.push(current);
                current = next;
            }
        }
        coalesced.push(current);
    }

    return coalesced;
}
