import { NextResponse } from 'next/server'
import { fetchStockSearch } from '@/lib/fmp/client'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q')?.trim() ?? ''
  if (!q) return NextResponse.json([])
  const results = await fetchStockSearch(q)
  return NextResponse.json(results)
}
