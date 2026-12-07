import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase/client'

async function getUser(supabase: ReturnType<typeof createServerClient>) {
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export async function GET(_req: Request) {
  const supabase = createServerClient()
  const user = await getUser(supabase)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data: watchlistRows, error } = await supabase
    .from('watchlist')
    .select('ticker, score_at_add')
    .eq('user_id', user.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const tickers = (watchlistRows ?? []).map((r: any) => r.ticker)
  let scoreMap: Record<string, number | null> = {}
  if (tickers.length) {
    const { data: scores } = await supabase
      .from('score_cache')
      .select('ticker, score')
      .in('ticker', tickers)
    for (const s of (scores ?? []) as any[]) scoreMap[s.ticker] = s.score
  }

  const rows = (watchlistRows ?? []).map((row: any) => ({
    ticker: row.ticker,
    scoreAtAdd: row.score_at_add,
    currentScore: scoreMap[row.ticker] ?? null,
  }))

  return NextResponse.json(rows)
}

export async function POST(req: Request) {
  const supabase = createServerClient()
  const user = await getUser(supabase)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { ticker, score } = await req.json()
  const { error } = await supabase
    .from('watchlist')
    .insert({ user_id: user.id, ticker, score_at_add: score })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true }, { status: 201 })
}

export async function DELETE(req: Request) {
  const supabase = createServerClient()
  const user = await getUser(supabase)
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const ticker = searchParams.get('ticker')
  if (!ticker) return NextResponse.json({ error: 'ticker required' }, { status: 400 })

  const { error } = await supabase
    .from('watchlist')
    .delete()
    .eq('user_id', user.id)
    .eq('ticker', ticker)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
