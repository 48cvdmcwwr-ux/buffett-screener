import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/client'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const minScore = parseInt(searchParams.get('minScore') ?? '60', 10)

  const supabase = createServerClient()
  const { data, error } = await supabase
    .from('score_cache')
    .select('ticker, score, breakdown, sp500_constituents(name, sector)')
    .gte('score', minScore)
    .order('score', { ascending: false })

  if (error || !data) return NextResponse.json([])

  const rows = (data as any[]).map(row => {
    const criteria: any[] = row.breakdown?.criteria ?? []
    const topCriteria = [...criteria]
      .sort((a, b) => b.pointsEarned - a.pointsEarned)
      .slice(0, 3)
      .map(c => c.label)

    return {
      ticker: row.ticker,
      name: row.sp500_constituents?.name ?? row.ticker,
      sector: row.sp500_constituents?.sector ?? '',
      score: row.score,
      topCriteria,
    }
  })

  return NextResponse.json(rows)
}
