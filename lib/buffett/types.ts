export interface AnnualFinancials {
  year: number
  revenue: number
  netIncome: number
  eps: number
  roe: number
  debtToEquity: number
  netProfitMargin: number
  freeCashFlow: number
  fcfToNetIncome: number
  peRatio: number
}

export interface FinancialData {
  ticker: string
  companyName: string
  sector: string
  currentPrice: number
  annuals: AnnualFinancials[]
}

export type CriterionStatus = 'pass' | 'partial' | 'fail'

export interface CriterionResult {
  id: number
  label: string
  value: number
  valueLabel: string
  threshold: string
  status: CriterionStatus
  pointsEarned: number
  pointsMax: number
  yearsAvailable?: number
}

export interface ScoreResult {
  ticker: string
  totalScore: number
  band: 'strong' | 'research' | 'mixed' | 'weak'
  grade: 'A' | 'B' | 'C' | 'D' | 'F'
  criteria: CriterionResult[]
  limitedHistory: boolean
}
