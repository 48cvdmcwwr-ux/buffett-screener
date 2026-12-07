import { NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/client'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const minScore = parseInt(searchParams.get('minScore') ?? '60', 10)

  const supabase = createServiceClient()

  const { data: cacheRows, error } = await supabase
    .from('score_cache')
    .select('ticker, score, breakdown')
    .gte('score', minScore)
    .order('score', { ascending: false })

  if (error || !cacheRows) return NextResponse.json([])
  if (cacheRows.length === 0) return NextResponse.json([])

  const tickers = cacheRows.map((r: any) => r.ticker)
  const { data: constituents } = await supabase
    .from('sp500_constituents')
    .select('ticker, name, sector')
    .in('ticker', tickers)

  const nameMap: Record<string, { name: string; sector: string }> = {}
  for (const c of (constituents ?? []) as any[]) {
    nameMap[c.ticker] = { name: c.name, sector: c.sector }
  }

  const rows = (cacheRows as any[]).map(row => {
    const criteria: any[] = row.breakdown?.criteria ?? []
    const topCriteria = [...criteria]
      .sort((a: any, b: any) => b.pointsEarned - a.pointsEarned)
      .slice(0, 3)
      .map((c: any) => c.label)

    return {
      ticker: row.ticker,
      name: nameMap[row.ticker]?.name ?? row.ticker,
      sector: nameMap[row.ticker]?.sector ?? '',
      score: row.score,
      topCriteria,
    }
  })

  return NextResponse.json(rows)
}
