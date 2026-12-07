import { NextResponse } from 'next/server'
import { fetchSP500Constituents } from '@/lib/fmp/client'
import { createServiceClient } from '@/lib/supabase/client'

export async function POST(req: Request) {
  if (req.headers.get('Authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const constituents = await fetchSP500Constituents()
  const supabase = createServiceClient()

  const rows = constituents.map(c => ({
    ticker: c.ticker,
    name: c.name,
    sector: c.sector,
    updated_at: new Date().toISOString(),
  }))

  const { error } = await supabase
    .from('sp500_constituents')
    .upsert(rows, { onConflict: 'ticker' })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ synced: rows.length })
}
