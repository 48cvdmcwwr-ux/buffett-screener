import type { FMPProfile, FMPKeyMetrics, FMPIncomeStatement, FMPCashFlow } from './types'
import type { FinancialData, AnnualFinancials } from '../buffett/types'

export function transformFMPToFinancialData(
  profile: FMPProfile,
  keyMetrics: FMPKeyMetrics[],
  income: FMPIncomeStatement[],
  cashFlow: FMPCashFlow[]
): FinancialData {
  const count = Math.min(keyMetrics.length, income.length, cashFlow.length, 10)

  const incomeByYear = new Map(income.map(r => [r.calendarYear, r]))
  const cashFlowByYear = new Map(cashFlow.map(r => [r.calendarYear, r]))

  const annuals: AnnualFinancials[] = keyMetrics
    .slice(0, count)
    .map(km => {
      const inc = incomeByYear.get(km.calendarYear)
      const cf = cashFlowByYear.get(km.calendarYear)
      const netIncome = inc?.netIncome ?? 0
      const fcf = cf?.freeCashFlow ?? 0
      return {
        year: parseInt(km.calendarYear, 10),
        revenue: inc?.revenue ?? 0,
        netIncome,
        eps: inc?.eps ?? 0,
        roe: km.returnOnEquity,
        debtToEquity: km.debtToEquity,
        netProfitMargin: km.netProfitMargin,
        freeCashFlow: fcf,
        fcfToNetIncome: netIncome === 0 ? Infinity : fcf / netIncome,
        peRatio: km.peRatio,
      }
    })
    .sort((a, b) => b.year - a.year)

  return {
    ticker: profile.symbol,
    companyName: profile.companyName,
    sector: profile.sector,
    currentPrice: profile.price,
    annuals,
  }
}
