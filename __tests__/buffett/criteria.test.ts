import {
  evaluateROE,
  evaluateDebtToEquity,
  evaluateEPSGrowth,
  evaluateNetProfitMargin,
  evaluateFreeCashFlow,
  evaluatePERatio,
  evaluateRevenueGrowth,
  evaluateFCFToNetIncome,
} from '../../lib/buffett/criteria'
import type { AnnualFinancials } from '../../lib/buffett/types'

function makeAnnuals(n: number, overrides: Partial<AnnualFinancials> = {}): AnnualFinancials[] {
  return Array.from({ length: n }, (_, i) => ({
    year: 2024 - i,
    revenue: 1_000_000,
    netIncome: 100_000,
    eps: 2.0,
    roe: 0.18,
    debtToEquity: 0.3,
    netProfitMargin: 0.10,
    freeCashFlow: 80_000,
    fcfToNetIncome: 0.80,
    peRatio: 20,
    ...overrides,
  }))
}

function makeAnnualsWithEPSGrowth(n: number, cagr: number): AnnualFinancials[] {
  return Array.from({ length: n }, (_, i) => {
    const yearsBack = n - 1 - i
    return {
      year: 2024 - i,
      revenue: 1_000_000,
      netIncome: 100_000,
      eps: 2.0 * Math.pow(1 + cagr, yearsBack),
      roe: 0.18,
      debtToEquity: 0.3,
      netProfitMargin: 0.10,
      freeCashFlow: 80_000,
      fcfToNetIncome: 0.80,
      peRatio: 20,
    }
  })
}

function makeAnnualsWithRevGrowth(n: number, cagr: number): AnnualFinancials[] {
  return Array.from({ length: n }, (_, i) => {
    const yearsBack = n - 1 - i
    return {
      year: 2024 - i,
      revenue: 1_000_000 * Math.pow(1 + cagr, yearsBack),
      netIncome: 100_000,
      eps: 2.0,
      roe: 0.18,
      debtToEquity: 0.3,
      netProfitMargin: 0.10,
      freeCashFlow: 80_000,
      fcfToNetIncome: 0.80,
      peRatio: 20,
    }
  })
}

function makeAnnualsWithNegFCF(total: number, negCount: number): AnnualFinancials[] {
  return Array.from({ length: total }, (_, i) => ({
    year: 2024 - i,
    revenue: 1_000_000,
    netIncome: 100_000,
    eps: 2.0,
    roe: 0.18,
    debtToEquity: 0.3,
    netProfitMargin: 0.10,
    freeCashFlow: i < negCount ? -50_000 : 80_000,
    fcfToNetIncome: i < negCount ? -0.5 : 0.80,
    peRatio: 20,
  }))
}

describe('evaluateROE', () => {
  it('awards 20 pts when avg ROE >= 15%', () => {
    expect(evaluateROE(makeAnnuals(10, { roe: 0.18 }))).toMatchObject({ id: 1, status: 'pass', pointsEarned: 20, pointsMax: 20 })
  })
  it('awards 10 pts when avg ROE is 10–15%', () => {
    expect(evaluateROE(makeAnnuals(10, { roe: 0.12 }))).toMatchObject({ id: 1, status: 'partial', pointsEarned: 10 })
  })
  it('awards 0 pts when avg ROE < 10%', () => {
    expect(evaluateROE(makeAnnuals(10, { roe: 0.07 }))).toMatchObject({ id: 1, status: 'fail', pointsEarned: 0 })
  })
  it('prorates points when fewer than 10 years available', () => {
    expect(evaluateROE(makeAnnuals(6, { roe: 0.18 }))).toMatchObject({ status: 'pass', pointsEarned: 12, yearsAvailable: 6 })
  })
})

describe('evaluateDebtToEquity', () => {
  it('awards 15 pts when D/E <= 0.5', () => {
    expect(evaluateDebtToEquity(makeAnnuals(1, { debtToEquity: 0.3 }))).toMatchObject({ id: 2, status: 'pass', pointsEarned: 15 })
  })
  it('awards 7 pts when D/E is 0.5–1.0', () => {
    expect(evaluateDebtToEquity(makeAnnuals(1, { debtToEquity: 0.7 }))).toMatchObject({ id: 2, status: 'partial', pointsEarned: 7 })
  })
  it('awards 0 pts when D/E > 1.0', () => {
    expect(evaluateDebtToEquity(makeAnnuals(1, { debtToEquity: 1.5 }))).toMatchObject({ id: 2, status: 'fail', pointsEarned: 0 })
  })
  it('awards 0 pts when D/E = Infinity (zero equity)', () => {
    expect(evaluateDebtToEquity(makeAnnuals(1, { debtToEquity: Infinity }))).toMatchObject({ status: 'fail', pointsEarned: 0 })
  })
})

describe('evaluateEPSGrowth', () => {
  it('awards 20 pts when EPS CAGR >= 10%', () => {
    expect(evaluateEPSGrowth(makeAnnualsWithEPSGrowth(10, 0.12))).toMatchObject({ id: 3, status: 'pass', pointsEarned: 20 })
  })
  it('awards 10 pts when EPS CAGR is 5–10%', () => {
    expect(evaluateEPSGrowth(makeAnnualsWithEPSGrowth(10, 0.07))).toMatchObject({ id: 3, status: 'partial', pointsEarned: 10 })
  })
  it('awards 0 pts when EPS CAGR < 5%', () => {
    expect(evaluateEPSGrowth(makeAnnualsWithEPSGrowth(10, 0.02))).toMatchObject({ id: 3, status: 'fail', pointsEarned: 0 })
  })
})

describe('evaluateNetProfitMargin', () => {
  it('awards 15 pts when avg margin >= 20%', () => {
    expect(evaluateNetProfitMargin(makeAnnuals(10, { netProfitMargin: 0.22 }))).toMatchObject({ id: 4, status: 'pass', pointsEarned: 15 })
  })
  it('awards 7 pts when avg margin is 10–20%', () => {
    expect(evaluateNetProfitMargin(makeAnnuals(10, { netProfitMargin: 0.14 }))).toMatchObject({ id: 4, status: 'partial', pointsEarned: 7 })
  })
  it('awards 0 pts when avg margin < 10%', () => {
    expect(evaluateNetProfitMargin(makeAnnuals(10, { netProfitMargin: 0.05 }))).toMatchObject({ id: 4, status: 'fail', pointsEarned: 0 })
  })
})

describe('evaluateFreeCashFlow', () => {
  it('awards 10 pts when FCF positive all 10 years', () => {
    expect(evaluateFreeCashFlow(makeAnnuals(10, { freeCashFlow: 1000 }))).toMatchObject({ id: 5, status: 'pass', pointsEarned: 10 })
  })
  it('awards 5 pts when FCF positive 8–9 of 10 years', () => {
    expect(evaluateFreeCashFlow(makeAnnualsWithNegFCF(10, 2))).toMatchObject({ id: 5, status: 'partial', pointsEarned: 5 })
  })
  it('awards 0 pts when FCF positive fewer than 8 of 10 years', () => {
    expect(evaluateFreeCashFlow(makeAnnualsWithNegFCF(10, 4))).toMatchObject({ id: 5, status: 'fail', pointsEarned: 0 })
  })
})

describe('evaluatePERatio', () => {
  it('awards 10 pts when P/E <= 25', () => {
    expect(evaluatePERatio(makeAnnuals(1, { peRatio: 20 }))).toMatchObject({ id: 6, status: 'pass', pointsEarned: 10 })
  })
  it('awards 5 pts when P/E is 25–35', () => {
    expect(evaluatePERatio(makeAnnuals(1, { peRatio: 30 }))).toMatchObject({ id: 6, status: 'partial', pointsEarned: 5 })
  })
  it('awards 0 pts when P/E > 35', () => {
    expect(evaluatePERatio(makeAnnuals(1, { peRatio: 50 }))).toMatchObject({ id: 6, status: 'fail', pointsEarned: 0 })
  })
  it('awards 0 pts when P/E is negative', () => {
    expect(evaluatePERatio(makeAnnuals(1, { peRatio: -5 }))).toMatchObject({ status: 'fail', pointsEarned: 0 })
  })
})

describe('evaluateRevenueGrowth', () => {
  it('awards 5 pts when revenue CAGR >= 5%', () => {
    expect(evaluateRevenueGrowth(makeAnnualsWithRevGrowth(10, 0.07))).toMatchObject({ id: 7, status: 'pass', pointsEarned: 5 })
  })
  it('awards 2 pts when revenue CAGR is 2–5%', () => {
    expect(evaluateRevenueGrowth(makeAnnualsWithRevGrowth(10, 0.03))).toMatchObject({ id: 7, status: 'partial', pointsEarned: 2 })
  })
  it('awards 0 pts when revenue CAGR < 2%', () => {
    expect(evaluateRevenueGrowth(makeAnnualsWithRevGrowth(10, 0.00))).toMatchObject({ id: 7, status: 'fail', pointsEarned: 0 })
  })
})

describe('evaluateFCFToNetIncome', () => {
  it('awards 5 pts when FCF/NI >= 0.8', () => {
    expect(evaluateFCFToNetIncome(makeAnnuals(1, { fcfToNetIncome: 0.9 }))).toMatchObject({ id: 8, status: 'pass', pointsEarned: 5 })
  })
  it('awards 2 pts when FCF/NI is 0.6–0.8', () => {
    expect(evaluateFCFToNetIncome(makeAnnuals(1, { fcfToNetIncome: 0.7 }))).toMatchObject({ id: 8, status: 'partial', pointsEarned: 2 })
  })
  it('awards 0 pts when FCF/NI < 0.6', () => {
    expect(evaluateFCFToNetIncome(makeAnnuals(1, { fcfToNetIncome: 0.4 }))).toMatchObject({ id: 8, status: 'fail', pointsEarned: 0 })
  })
  it('awards 0 pts when FCF/NI = Infinity (zero net income)', () => {
    expect(evaluateFCFToNetIncome(makeAnnuals(1, { fcfToNetIncome: Infinity }))).toMatchObject({ status: 'fail', pointsEarned: 0 })
  })
})

describe('empty annuals guard', () => {
  it('evaluateDebtToEquity returns fail with 0 pts on empty array', () => {
    expect(() => evaluateDebtToEquity([])).not.toThrow()
    expect(evaluateDebtToEquity([])).toMatchObject({ status: 'fail', pointsEarned: 0 })
  })
  it('evaluateEPSGrowth returns fail with 0 pts on empty array', () => {
    expect(() => evaluateEPSGrowth([])).not.toThrow()
    expect(evaluateEPSGrowth([])).toMatchObject({ status: 'fail', pointsEarned: 0 })
  })
  it('evaluatePERatio returns fail with 0 pts on empty array', () => {
    expect(() => evaluatePERatio([])).not.toThrow()
    expect(evaluatePERatio([])).toMatchObject({ status: 'fail', pointsEarned: 0 })
  })
  it('evaluateRevenueGrowth returns fail with 0 pts on empty array', () => {
    expect(() => evaluateRevenueGrowth([])).not.toThrow()
    expect(evaluateRevenueGrowth([])).toMatchObject({ status: 'fail', pointsEarned: 0 })
  })
  it('evaluateFCFToNetIncome returns fail with 0 pts on empty array', () => {
    expect(() => evaluateFCFToNetIncome([])).not.toThrow()
    expect(evaluateFCFToNetIncome([])).toMatchObject({ status: 'fail', pointsEarned: 0 })
  })
})
