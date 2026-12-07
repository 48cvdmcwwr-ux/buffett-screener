import { NextResponse } from 'next/server'
import { fetchStockData } from '@/lib/fmp/client'
import { computeBuffettScore } from '@/lib/buffett/score'
import { createServiceClient } from '@/lib/supabase/client'

export async function POST(req: Request) {
  if (req.headers.get('Authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const offset = parseInt(searchParams.get('offset') ?? '0', 10)
  const limit = parseInt(searchParams.get('limit') ?? '50', 10)

  const supabase = createServiceClient()
  const { data: tickers, error } = await supabase
    .from('sp500_constituents')
    .select('ticker')
    .range(offset, offset + limit - 1)

  if (error || !tickers) {
    return NextResponse.json({ error: 'Failed to fetch constituents' }, { status: 500 })
  }

  const results = await Promise.allSettled(
    tickers.map(async ({ ticker }) => {
      const data = await fetchStockData(ticker)
      return computeBuffettScore(data)
    })
  )

  const cacheRows = results
    .filter((r): r is PromiseFulfilledResult<any> => r.status === 'fulfilled')
    .map(r => ({
      ticker: r.value.ticker,
      score: r.value.totalScore,
      breakdown: { criteria: r.value.criteria },
      computed_at: new Date().toISOString(),
    }))

  if (cacheRows.length > 0) {
    await supabase
      .from('score_cache')
      .upsert(cacheRows, { onConflict: 'ticker' })
  }

  return NextResponse.json({ scored: cacheRows.length, offset, limit })
}
