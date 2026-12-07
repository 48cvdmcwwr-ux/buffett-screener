import type { AnnualFinancials, CriterionResult, CriterionStatus } from './types'

function avg(vals: number[]): number {
  return vals.reduce((a, b) => a + b, 0) / vals.length
}

function cagr(first: number, last: number, years: number): number {
  if (first <= 0 || last <= 0 || years <= 0) return NaN
  return Math.pow(last / first, 1 / years) - 1
}

function isInvalid(v: number): boolean {
  return !isFinite(v) || isNaN(v)
}

function proratePts(fullPts: number, years: number): number {
  return Math.floor(fullPts * (years / 10))
}

function partialPts(fullPts: number): number {
  return Math.floor(fullPts / 2)
}

export function evaluateROE(annuals: AnnualFinancials[]): CriterionResult {
  const years = Math.min(annuals.length, 10)
  const avgROE = avg(annuals.slice(0, years).map(a => a.roe))
  const pointsMax = 20
  let status: CriterionStatus
  let basePts: number

  if (isInvalid(avgROE)) {
    status = 'fail'; basePts = 0
  } else if (avgROE >= 0.15) {
    status = 'pass'; basePts = pointsMax
  } else if (avgROE >= 0.10) {
    status = 'partial'; basePts = partialPts(pointsMax)
  } else {
    status = 'fail'; basePts = 0
  }

  const pointsEarned = status === 'fail' ? 0 : proratePts(basePts, years)

  return {
    id: 1,
    label: 'Return on Equity',
    value: avgROE,
    valueLabel: isInvalid(avgROE) ? 'N/A' : `${(avgROE * 100).toFixed(1)}%`,
    threshold: '≥ 15%',
    status,
    pointsEarned,
    pointsMax,
    yearsAvailable: years,
  }
}

export function evaluateDebtToEquity(annuals: AnnualFinancials[]): CriterionResult {
  const pointsMax = 15
  if (!annuals.length) return { id: 2, label: 'Debt / Equity', value: 0, valueLabel: 'N/A', threshold: '≤ 0.5', status: 'fail', pointsEarned: 0, pointsMax }
  const de = annuals[0].debtToEquity
  let status: CriterionStatus
  let pointsEarned: number

  if (isInvalid(de) || de > 1.0) {
    status = 'fail'; pointsEarned = 0
  } else if (de <= 0.5) {
    status = 'pass'; pointsEarned = pointsMax
  } else {
    status = 'partial'; pointsEarned = partialPts(pointsMax)
  }

  return {
    id: 2,
    label: 'Debt / Equity',
    value: de,
    valueLabel: de.toFixed(2),
    threshold: '≤ 0.5',
    status,
    pointsEarned,
    pointsMax,
  }
}

export function evaluateEPSGrowth(annuals: AnnualFinancials[]): CriterionResult {
  const pointsMax = 20
  if (annuals.length < 2) return { id: 3, label: 'EPS Growth', value: NaN, valueLabel: 'N/A', threshold: '≥ 10%/yr', status: 'fail', pointsEarned: 0, pointsMax, yearsAvailable: annuals.length }
  const years = Math.min(annuals.length, 10)
  const sorted = annuals.slice(0, years).sort((a, b) => a.year - b.year)
  const epsCAGR = cagr(sorted[0].eps, sorted[sorted.length - 1].eps, years - 1)
  let status: CriterionStatus
  let basePts: number

  if (isInvalid(epsCAGR)) {
    status = 'fail'; basePts = 0
  } else if (epsCAGR >= 0.10) {
    status = 'pass'; basePts = pointsMax
  } else if (epsCAGR >= 0.05) {
    status = 'partial'; basePts = partialPts(pointsMax)
  } else {
    status = 'fail'; basePts = 0
  }

  const pointsEarned = status === 'fail' ? 0 : proratePts(basePts, years)

  return {
    id: 3,
    label: 'EPS Growth',
    value: epsCAGR,
    valueLabel: isInvalid(epsCAGR) ? 'N/A' : `${(epsCAGR * 100).toFixed(1)}%/yr`,
    threshold: '≥ 10%/yr',
    status,
    pointsEarned,
    pointsMax,
    yearsAvailable: years,
  }
}

export function evaluateNetProfitMargin(annuals: AnnualFinancials[]): CriterionResult {
  const years = Math.min(annuals.length, 10)
  const avgMargin = avg(annuals.slice(0, years).map(a => a.netProfitMargin))
  const pointsMax = 15
  let status: CriterionStatus
  let pointsEarned: number

  if (isInvalid(avgMargin)) {
    status = 'fail'; pointsEarned = 0
  } else if (avgMargin >= 0.20) {
    status = 'pass'; pointsEarned = pointsMax
  } else if (avgMargin >= 0.10) {
    status = 'partial'; pointsEarned = partialPts(pointsMax)
  } else {
    status = 'fail'; pointsEarned = 0
  }

  return {
    id: 4,
    label: 'Net Profit Margin',
    value: avgMargin,
    valueLabel: `${(avgMargin * 100).toFixed(1)}%`,
    threshold: '≥ 20%',
    status,
    pointsEarned,
    pointsMax,
  }
}

export function evaluateFreeCashFlow(annuals: AnnualFinancials[]): CriterionResult {
  const years = Math.min(annuals.length, 10)
  const slice = annuals.slice(0, years)
  const positiveYears = slice.filter(a => a.freeCashFlow > 0).length
  const ratio = positiveYears / years
  const pointsMax = 10
  let status: CriterionStatus
  let basePts: number

  if (ratio === 1.0) {
    status = 'pass'; basePts = pointsMax
  } else if (positiveYears >= years - 2 && years >= 8) {
    status = 'partial'; basePts = partialPts(pointsMax)
  } else {
    status = 'fail'; basePts = 0
  }

  const pointsEarned = status === 'fail' ? 0 : proratePts(basePts, years)

  return {
    id: 5,
    label: 'Free Cash Flow Positive',
    value: positiveYears,
    valueLabel: `${positiveYears}/${years} yrs`,
    threshold: 'All 10 yrs',
    status,
    pointsEarned,
    pointsMax,
    yearsAvailable: years,
  }
}

export function evaluatePERatio(annuals: AnnualFinancials[]): CriterionResult {
  const pointsMax = 10
  if (!annuals.length) return { id: 6, label: 'Price / Earnings', value: 0, valueLabel: 'N/A', threshold: '≤ 25', status: 'fail', pointsEarned: 0, pointsMax }
  const pe = annuals[0].peRatio
  let status: CriterionStatus
  let pointsEarned: number

  if (isInvalid(pe) || pe <= 0) {
    status = 'fail'; pointsEarned = 0
  } else if (pe <= 25) {
    status = 'pass'; pointsEarned = pointsMax
  } else if (pe <= 35) {
    status = 'partial'; pointsEarned = partialPts(pointsMax)
  } else {
    status = 'fail'; pointsEarned = 0
  }

  return {
    id: 6,
    label: 'Price / Earnings',
    value: pe,
    valueLabel: pe > 0 ? pe.toFixed(1) : 'N/A',
    threshold: '≤ 25',
    status,
    pointsEarned,
    pointsMax,
  }
}

export function evaluateRevenueGrowth(annuals: AnnualFinancials[]): CriterionResult {
  const pointsMax = 5
  if (annuals.length < 2) return { id: 7, label: 'Revenue Growth', value: NaN, valueLabel: 'N/A', threshold: '≥ 5%/yr', status: 'fail', pointsEarned: 0, pointsMax, yearsAvailable: annuals.length }
  const years = Math.min(annuals.length, 10)
  const sorted = annuals.slice(0, years).sort((a, b) => a.year - b.year)
  const revCAGR = cagr(sorted[0].revenue, sorted[sorted.length - 1].revenue, years - 1)
  let status: CriterionStatus
  let basePts: number

  if (isInvalid(revCAGR)) {
    status = 'fail'; basePts = 0
  } else if (revCAGR >= 0.05) {
    status = 'pass'; basePts = pointsMax
  } else if (revCAGR >= 0.02) {
    status = 'partial'; basePts = partialPts(pointsMax)
  } else {
    status = 'fail'; basePts = 0
  }

  const pointsEarned = status === 'fail' ? 0 : proratePts(basePts, years)

  return {
    id: 7,
    label: 'Revenue Growth',
    value: revCAGR,
    valueLabel: isInvalid(revCAGR) ? 'N/A' : `${(revCAGR * 100).toFixed(1)}%/yr`,
    threshold: '≥ 5%/yr',
    status,
    pointsEarned,
    pointsMax,
    yearsAvailable: years,
  }
}

export function evaluateFCFToNetIncome(annuals: AnnualFinancials[]): CriterionResult {
  const pointsMax = 5
  if (!annuals.length) return { id: 8, label: 'FCF / Net Income', value: 0, valueLabel: 'N/A', threshold: '≥ 0.8', status: 'fail', pointsEarned: 0, pointsMax }
  const ratio = annuals[0].fcfToNetIncome
  let status: CriterionStatus
  let pointsEarned: number

  if (isInvalid(ratio)) {
    status = 'fail'; pointsEarned = 0
  } else if (ratio >= 0.8) {
    status = 'pass'; pointsEarned = pointsMax
  } else if (ratio >= 0.6) {
    status = 'partial'; pointsEarned = partialPts(pointsMax)
  } else {
    status = 'fail'; pointsEarned = 0
  }

  return {
    id: 8,
    label: 'FCF / Net Income',
    value: ratio,
    valueLabel: ratio.toFixed(2),
    threshold: '≥ 0.8',
    status,
    pointsEarned,
    pointsMax,
  }
}
