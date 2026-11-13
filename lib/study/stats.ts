export function scoreSUS(responses: number[]): number {
  if (responses.length !== 10 || responses.some((score) => score < 1 || score > 5)) {
    throw new Error('SUS requires 10 responses on a 1-5 scale');
  }
  return responses.reduce((sum, score, index) => sum + (index % 2 === 0 ? score - 1 : 5 - score), 0) * 2.5;
}

export function mean(values: number[]): number {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

export function sd(values: number[]): number {
  if (values.length < 2) return 0;
  const average = mean(values);
  return Math.sqrt(values.reduce((sum, value) => sum + (value - average) ** 2, 0) / (values.length - 1));
}

function logGamma(z: number): number {
  const coefficients = [676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406, 12.507343278686905, -0.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7];
  if (z < 0.5) return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - logGamma(1 - z);
  const shifted = z - 1;
  let x = 0.9999999999998099;
  coefficients.forEach((coefficient, index) => { x += coefficient / (shifted + index + 1); });
  const t = shifted + coefficients.length - 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (shifted + 0.5) * Math.log(t) - t + Math.log(x);
}

function studentTPValue(t: number, df: number): number {
  if (df <= 0 || !Number.isFinite(t)) return 1;
  const limit = Math.abs(t);
  if (limit === 0) return 1;
  const logConstant = logGamma((df + 1) / 2) - logGamma(df / 2) - 0.5 * Math.log(df * Math.PI);
  const density = (x: number) => Math.exp(logConstant - ((df + 1) / 2) * Math.log1p((x * x) / df));
  const steps = 400;
  const width = limit / steps;
  let area = density(0) + density(limit);
  for (let index = 1; index < steps; index++) area += (index % 2 === 0 ? 2 : 4) * density(index * width);
  area *= width / 3;
  return Math.max(0, Math.min(1, 1 - 2 * area));
}

export function pairedTTest(before: number[], after: number[]): { t: number; df: number; p: number; significant: boolean } {
  if (before.length !== after.length || before.length < 2) return { t: 0, df: 0, p: 1, significant: false };
  const differences = before.map((value, index) => after[index] - value);
  const spread = sd(differences);
  const df = differences.length - 1;
  if (spread === 0) return { t: 0, df, p: 1, significant: false };
  const t = mean(differences) / (spread / Math.sqrt(differences.length));
  const p = studentTPValue(t, df);
  return { t, df, p, significant: p < 0.05 };
}

export function pairedCohensD(before: number[], after: number[]): number {
  if (before.length !== after.length || before.length < 2) return 0;
  const differences = before.map((value, index) => after[index] - value);
  const spread = sd(differences);
  return spread === 0 ? 0 : mean(differences) / spread;
}

export function wilcoxon(before: number[], after: number[]): { W: number; p: number; significant: boolean; n: number } {
  if (before.length !== after.length) return { W: 0, p: 1, significant: false, n: 0 };
  const differences = before.map((value, index) => after[index] - value).filter((value) => value !== 0);
  const n = differences.length;
  if (n === 0) return { W: 0, p: 1, significant: false, n };

  const indexed = differences.map((difference, index) => ({ difference, absolute: Math.abs(difference), index })).sort((a, b) => a.absolute - b.absolute);
  const ranks: number[] = new Array(n);
  for (let start = 0; start < n;) {
    let end = start;
    while (end < n && indexed[end].absolute === indexed[start].absolute) end++;
    const averageRank = (start + 1 + end) / 2;
    for (let index = start; index < end; index++) ranks[indexed[index].index] = averageRank;
    start = end;
  }
  const W = differences.reduce((sum, difference, index) => difference > 0 ? sum + ranks[index] : sum, 0);
  const rankTotal = ranks.reduce((sum, rank) => sum + rank, 0);
  const distance = Math.abs(W - rankTotal / 2);
  let p: number;

  if (n <= 20) {
    const combinations = 2 ** n;
    let atLeastAsExtreme = 0;
    for (let mask = 0; mask < combinations; mask++) {
      let positive = 0;
      for (let index = 0; index < n; index++) if ((mask & (1 << index)) !== 0) positive += ranks[index];
      if (Math.abs(positive - rankTotal / 2) >= distance - 1e-12) atLeastAsExtreme++;
    }
    p = atLeastAsExtreme / combinations;
  } else {
    const variance = ranks.reduce((sum, rank) => sum + rank * rank, 0) / 4;
    const z = variance > 0 ? Math.max(0, (distance - 0.5) / Math.sqrt(variance)) : 0;
    const k = 1 / (1 + 0.2316419 * z);
    const polynomial = k * (0.319381530 + k * (-0.356563782 + k * (1.781477937 + k * (-1.821255978 + k * 1.330274429))));
    p = Math.min(1, 2 * Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI) * polynomial);
  }
  return { W, p, significant: p < 0.05, n };
}

export function completionRate(completed: number, total: number): number {
  return total ? Math.round((completed / total) * 1000) / 10 : 0;
}
