import { computeBuffettScore } from '../../lib/buffett/score'
import type { FinancialData, AnnualFinancials } from '../../lib/buffett/types'

function makeAnnuals(n: number, overrides: Partial<AnnualFinancials> = {}): AnnualFinancials[] {
  return Array.from({ length: n }, (_, i) => ({
    year: 2024 - i,
    revenue: 1_000_000 * Math.pow(1.08, n - 1 - i),
    netIncome: 250_000 * Math.pow(1.12, n - 1 - i),
    eps: 2.0 * Math.pow(1.12, n - 1 - i),
    roe: 0.20,
    debtToEquity: 0.2,
    netProfitMargin: 0.25,
    freeCashFlow: 200_000,
    fcfToNetIncome: 0.85,
    peRatio: 20,
    ...overrides,
  }))
}

function makePerfectData(): FinancialData {
  return {
    ticker: 'PERF',
    companyName: 'Perfect Co',
    sector: 'Technology',
    currentPrice: 100,
    annuals: makeAnnuals(10),
  }
}

describe('computeBuffettScore', () => {
  it('scores a perfect stock at 100 with grade A and band strong', () => {
    const result = computeBuffettScore(makePerfectData())
    expect(result.totalScore).toBe(100)
    expect(result.grade).toBe('A')
    expect(result.band).toBe('strong')
    expect(result.criteria).toHaveLength(8)
    expect(result.limitedHistory).toBe(false)
    expect(result.ticker).toBe('PERF')
  })

  it('grades score >= 80 as A, band strong', () => {
    const data = makePerfectData()
    const result = computeBuffettScore(data)
    expect(result.totalScore).toBeGreaterThanOrEqual(80)
    expect(result.grade).toBe('A')
    expect(result.band).toBe('strong')
  })

  it('grades score 60–79 as B, band research', () => {
    const data: FinancialData = {
      ticker: 'B',
      companyName: 'B Co',
      sector: 'Finance',
      currentPrice: 50,
      annuals: makeAnnuals(10, { roe: 0.14, peRatio: 28, netProfitMargin: 0.14 }),
    }
    const result = computeBuffettScore(data)
    expect(result.totalScore).toBeGreaterThanOrEqual(60)
    expect(result.totalScore).toBeLessThan(80)
    expect(result.grade).toBe('B')
    expect(result.band).toBe('research')
  })

  it('grades score 40–59 as C, band mixed', () => {
    const data: FinancialData = {
      ticker: 'C',
      companyName: 'C Co',
      sector: 'Energy',
      currentPrice: 30,
      annuals: makeAnnuals(10, { roe: 0.08, debtToEquity: 0.8, peRatio: 30, netProfitMargin: 0.08 }),
    }
    const result = computeBuffettScore(data)
    expect(result.totalScore).toBeGreaterThanOrEqual(40)
    expect(result.totalScore).toBeLessThan(60)
    expect(result.grade).toBe('C')
    expect(result.band).toBe('mixed')
  })

  it('grades score 20–39 as D, band weak', () => {
    const data: FinancialData = {
      ticker: 'D',
      companyName: 'D Co',
      sector: 'Retail',
      currentPrice: 10,
      annuals: makeAnnuals(10, {
        roe: 0.06,
        debtToEquity: 0.9,
        peRatio: 32,
        netProfitMargin: 0.06,
        freeCashFlow: -1000,
        fcfToNetIncome: -0.5,
      }),
    }
    const result = computeBuffettScore(data)
    expect(result.totalScore).toBeGreaterThanOrEqual(20)
    expect(result.totalScore).toBeLessThan(40)
    expect(result.grade).toBe('D')
    expect(result.band).toBe('weak')
  })

  it('grades score < 20 as F, band weak', () => {
    const data: FinancialData = {
      ticker: 'F',
      companyName: 'F Co',
      sector: 'Misc',
      currentPrice: 5,
      annuals: makeAnnuals(10, {
        roe: 0.03,
        debtToEquity: 2.0,
        peRatio: 60,
        netProfitMargin: 0.02,
        freeCashFlow: -1000,
        fcfToNetIncome: -0.5,
        eps: 1.0,
        revenue: 500_000,
      }),
    }
    const result = computeBuffettScore(data)
    expect(result.totalScore).toBeLessThan(20)
    expect(result.grade).toBe('F')
    expect(result.band).toBe('weak')
  })

  it('sets limitedHistory = true when fewer than 10 years available', () => {
    const data: FinancialData = {
      ticker: 'SHORT',
      companyName: 'Short Co',
      sector: 'Technology',
      currentPrice: 80,
      annuals: makeAnnuals(6),
    }
    expect(computeBuffettScore(data).limitedHistory).toBe(true)
  })

  it('sets limitedHistory = false when 10 years available', () => {
    expect(computeBuffettScore(makePerfectData()).limitedHistory).toBe(false)
  })
})
