import type { FinancialData, ScoreResult } from './types'
import {
  evaluateROE,
  evaluateDebtToEquity,
  evaluateEPSGrowth,
  evaluateNetProfitMargin,
  evaluateFreeCashFlow,
  evaluatePERatio,
  evaluateRevenueGrowth,
  evaluateFCFToNetIncome,
} from './criteria'

export function computeBuffettScore(data: FinancialData): ScoreResult {
  const criteria = [
    evaluateROE(data.annuals),
    evaluateDebtToEquity(data.annuals),
    evaluateEPSGrowth(data.annuals),
    evaluateNetProfitMargin(data.annuals),
    evaluateFreeCashFlow(data.annuals),
    evaluatePERatio(data.annuals),
    evaluateRevenueGrowth(data.annuals),
    evaluateFCFToNetIncome(data.annuals),
  ]

  const totalScore = criteria.reduce((sum, c) => sum + c.pointsEarned, 0)

  const band =
    totalScore >= 80 ? 'strong' :
    totalScore >= 60 ? 'research' :
    totalScore >= 40 ? 'mixed' : 'weak'

  const grade =
    totalScore >= 80 ? 'A' :
    totalScore >= 60 ? 'B' :
    totalScore >= 40 ? 'C' :
    totalScore >= 20 ? 'D' : 'F'

  const limitedHistory = criteria.some(
    c => c.yearsAvailable !== undefined && c.yearsAvailable < 10
  )

  return { ticker: data.ticker, totalScore, band, grade, criteria, limitedHistory }
}
