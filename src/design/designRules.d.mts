export type Counts = Record<string, number>;
export type Baseline = Record<string, Counts>;
export function countRules(source: string, filename?: string): Counts;
export function collectRules(): Baseline;
export function compareRules(current: Baseline, baseline: Baseline): {
  increased: string[];
  decreased: string[];
};
