import { transformFMPToFinancialData } from '../../lib/fmp/transform'
import type { FMPProfile, FMPKeyMetrics, FMPIncomeStatement, FMPCashFlow } from '../../lib/fmp/types'

const profileFixture: FMPProfile = {
  symbol: 'AAPL',
  companyName: 'Apple Inc.',
  sector: 'Technology',
  price: 185.5,
}

const keyMetricsFixture: FMPKeyMetrics[] = Array.from({ length: 10 }, (_, i) => ({
  calendarYear: String(2024 - i),
  returnOnEquity: 0.147 - i * 0.005,
  debtToEquity: 1.73 + i * 0.1,
  netProfitMargin: 0.253 - i * 0.01,
  peRatio: 29.1 - i,
}))

const incomeFixture: FMPIncomeStatement[] = Array.from({ length: 10 }, (_, i) => ({
  calendarYear: String(2024 - i),
  revenue: 390_000_000_000 - i * 10_000_000_000,
  netIncome: 97_000_000_000 - i * 2_000_000_000,
  eps: 6.11 - i * 0.3,
}))

const cashFlowFixture: FMPCashFlow[] = Array.from({ length: 10 }, (_, i) => ({
  calendarYear: String(2024 - i),
  freeCashFlow: 101_000_000_000 - i * 5_000_000_000,
}))

describe('transformFMPToFinancialData', () => {
  it('maps ticker and company name from profile', () => {
    const result = transformFMPToFinancialData(profileFixture, keyMetricsFixture, incomeFixture, cashFlowFixture)
    expect(result.ticker).toBe('AAPL')
    expect(result.companyName).toBe('Apple Inc.')
    expect(result.sector).toBe('Technology')
    expect(result.currentPrice).toBe(185.5)
  })

  it('returns 10 annual rows', () => {
    const result = transformFMPToFinancialData(profileFixture, keyMetricsFixture, incomeFixture, cashFlowFixture)
    expect(result.annuals).toHaveLength(10)
  })

  it('sorts annuals descending by year', () => {
    const result = transformFMPToFinancialData(profileFixture, keyMetricsFixture, incomeFixture, cashFlowFixture)
    expect(result.annuals[0].year).toBe(2024)
    expect(result.annuals[9].year).toBe(2015)
  })

  it('maps ROE from keyMetrics', () => {
    const result = transformFMPToFinancialData(profileFixture, keyMetricsFixture, incomeFixture, cashFlowFixture)
    expect(result.annuals[0].roe).toBeCloseTo(0.147, 2)
  })

  it('maps debtToEquity from keyMetrics', () => {
    const result = transformFMPToFinancialData(profileFixture, keyMetricsFixture, incomeFixture, cashFlowFixture)
    expect(result.annuals[0].debtToEquity).toBeCloseTo(1.73, 2)
  })

  it('maps netProfitMargin from keyMetrics', () => {
    const result = transformFMPToFinancialData(profileFixture, keyMetricsFixture, incomeFixture, cashFlowFixture)
    expect(result.annuals[0].netProfitMargin).toBeCloseTo(0.253, 2)
  })

  it('maps peRatio from keyMetrics', () => {
    const result = transformFMPToFinancialData(profileFixture, keyMetricsFixture, incomeFixture, cashFlowFixture)
    expect(result.annuals[0].peRatio).toBeCloseTo(29.1, 1)
  })

  it('computes fcfToNetIncome as cashFlow / netIncome', () => {
    const result = transformFMPToFinancialData(profileFixture, keyMetricsFixture, incomeFixture, cashFlowFixture)
    const expectedRatio = cashFlowFixture[0].freeCashFlow / incomeFixture[0].netIncome
    expect(result.annuals[0].fcfToNetIncome).toBeCloseTo(expectedRatio, 4)
  })

  it('limits to min of all four array lengths', () => {
    const result = transformFMPToFinancialData(profileFixture, keyMetricsFixture.slice(0, 4), incomeFixture, cashFlowFixture)
    expect(result.annuals).toHaveLength(4)
  })

  it('returns Infinity for fcfToNetIncome when netIncome is zero', () => {
    const incomeWithZero: FMPIncomeStatement[] = [
      { calendarYear: '2024', revenue: 100, netIncome: 0, eps: 0 },
    ]
    const result = transformFMPToFinancialData(
      profileFixture,
      keyMetricsFixture.slice(0, 1),
      incomeWithZero,
      cashFlowFixture.slice(0, 1)
    )
    expect(result.annuals[0].fcfToNetIncome).toBe(Infinity)
  })
})
