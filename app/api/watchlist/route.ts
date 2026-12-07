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

  const { data, error } = await supabase
    .from('watchlist')
    .select('ticker, score_at_add, score_cache(score)')
    .eq('user_id', user.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const rows = (data ?? []).map((row: any) => ({
    ticker: row.ticker,
    scoreAtAdd: row.score_at_add,
    currentScore: row.score_cache?.score ?? null,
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

  const { error } = await supabase
    .from('watchlist')
    .delete()
    .eq('user_id', user.id)
    .eq('ticker', ticker)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ ok: true })
}
