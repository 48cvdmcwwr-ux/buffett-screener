import { NextResponse } from 'next/server'
import { fetchStockData, FMPRateLimitError, FMPNotFoundError } from '@/lib/fmp/client'
import { computeBuffettScore } from '@/lib/buffett/score'

export async function GET(
  _req: Request,
  { params }: { params: { ticker: string } }
) {
  try {
    const data = await fetchStockData(params.ticker)
    const result = computeBuffettScore(data)
    return NextResponse.json(result)
  } catch (err) {
    if (err instanceof FMPRateLimitError) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Try again shortly.' },
        { status: 503, headers: { 'Retry-After': '60' } }
      )
    }
    if (err instanceof FMPNotFoundError) {
      return NextResponse.json({ error: 'Ticker not found' }, { status: 404 })
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
