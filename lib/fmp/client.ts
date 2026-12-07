import type { FinancialData } from '../buffett/types'
import type { FMPProfile, FMPKeyMetrics, FMPIncomeStatement, FMPCashFlow, FMPSearchResult, FMPSP500Constituent } from './types'
import { transformFMPToFinancialData } from './transform'

export class FMPRateLimitError extends Error {
  constructor() { super('FMP API rate limit exceeded (429)') }
}

export class FMPNotFoundError extends Error {
  constructor(ticker: string) { super(`Ticker not found: ${ticker}`) }
}

const BASE = 'https://financialmodelingprep.com/api'
const CACHE = { next: { revalidate: 86400 } } as const

async function fmpFetch<T>(path: string): Promise<T> {
  const url = `${BASE}${path}${path.includes('?') ? '&' : '?'}apikey=${process.env.FMP_API_KEY}`
  const res = await fetch(url, CACHE)
  if (res.status === 429) throw new FMPRateLimitError()
  if (!res.ok) throw new Error(`FMP API error: ${res.status}`)
  return res.json() as Promise<T>
}

export async function fetchStockData(ticker: string): Promise<FinancialData> {
  const t = ticker.toUpperCase()
  const [profiles, keyMetrics, income, cashFlow] = await Promise.all([
    fmpFetch<FMPProfile[]>(`/v3/profile/${t}`),
    fmpFetch<FMPKeyMetrics[]>(`/v3/key-metrics/${t}?limit=10`),
    fmpFetch<FMPIncomeStatement[]>(`/v3/income-statement/${t}?limit=10`),
    fmpFetch<FMPCashFlow[]>(`/v3/cash-flow-statement/${t}?limit=10`),
  ])
  if (!profiles || profiles.length === 0) throw new FMPNotFoundError(t)
  return transformFMPToFinancialData(profiles[0], keyMetrics, income, cashFlow)
}

export async function fetchStockSearch(query: string): Promise<{ ticker: string; name: string }[]> {
  const encoded = encodeURIComponent(query)
  const results = await fmpFetch<FMPSearchResult[]>(
    `/v3/search?query=${encoded}&limit=10&exchange=NASDAQ,NYSE`
  )
  return results.map(r => ({ ticker: r.symbol, name: r.name }))
}

export async function fetchSP500Constituents(): Promise<{ ticker: string; name: string; sector: string }[]> {
  const results = await fmpFetch<FMPSP500Constituent[]>('/v3/sp500_constituent')
  return results.map(r => ({ ticker: r.symbol, name: r.name, sector: r.sector }))
}
