export const arr = (mrr: number) => mrr * 12;

export const ltv = (arpa: number, gmPct: number, churnMonthlyPct: number) =>
  (arpa * gmPct) / Math.max(churnMonthlyPct, 0.0001);

export const ltvToCac = (ltvVal: number, cac: number) => ltvVal / Math.max(cac, 0.01);

export const paybackMonths = (cac: number, arpa: number, gmPct: number) =>
  cac / Math.max(arpa * gmPct, 0.01);

export const nrr = (startARR: number, expansion: number, churn: number) =>
  (startARR + expansion - churn) / Math.max(startARR, 0.01);

export const burnMultiple = (netBurn: number, netNewARR: number) =>
  netBurn / Math.max(netNewARR, 0.01);
