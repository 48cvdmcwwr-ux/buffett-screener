export interface FMPProfile {
  symbol: string
  companyName: string
  sector: string
  price: number
}

export interface FMPKeyMetrics {
  calendarYear: string
  returnOnEquity: number
  debtToEquity: number
  netProfitMargin: number
  peRatio: number
}

export interface FMPIncomeStatement {
  calendarYear: string
  revenue: number
  netIncome: number
  eps: number
}

export interface FMPCashFlow {
  calendarYear: string
  freeCashFlow: number
}

export interface FMPSearchResult {
  symbol: string
  name: string
  exchangeShortName: string
}

export interface FMPSP500Constituent {
  symbol: string
  name: string
  sector: string
}
