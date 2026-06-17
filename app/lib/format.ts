/** 칩 수를 천 단위 구분 기호와 함께 표시. */
export function formatChips(n: number): string {
  return `${Math.round(n).toLocaleString()}칩`;
}
