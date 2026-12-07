import { createServerClient } from '@/lib/supabase/client'
import { redirect } from 'next/navigation'

interface WatchlistItem {
  ticker: string
  scoreAtAdd: number | null
  currentScore: number | null
}

function ScoreDelta({ scoreAtAdd, currentScore }: { scoreAtAdd: number | null; currentScore: number | null }) {
  if (scoreAtAdd == null || currentScore == null) return null
  const delta = currentScore - scoreAtAdd
  if (delta === 0) return null
  const positive = delta > 0
  return (
    <span className={`ml-1 text-xs font-medium ${positive ? 'text-green-600' : 'text-red-600'}`}>
      {positive ? '+' : ''}{delta}
    </span>
  )
}

async function RemoveButton({ ticker }: { ticker: string }) {
  async function remove() {
    'use server'
    await fetch(`/api/watchlist?ticker=${ticker}`, { method: 'DELETE' })
  }
  return (
    <form action={remove}>
      <button type="submit" className="text-xs text-red-500 hover:text-red-700 transition-colors">
        Remove
      </button>
    </form>
  )
}

export default async function WatchlistPage() {
  const supabase = createServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data, error } = await supabase
    .from('watchlist')
    .select('ticker, score_at_add, score_cache(score)')
    .eq('user_id', user.id)
    .order('added_at', { ascending: false })

  const items: WatchlistItem[] = (data ?? []).map((row: any) => ({
    ticker: row.ticker,
    scoreAtAdd: row.score_at_add,
    currentScore: row.score_cache?.score ?? null,
  }))

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">My Watchlist</h1>
      <p className="text-sm text-gray-500 mb-6">Stocks you're tracking — scores update nightly.</p>

      {items.length === 0 ? (
        <div className="rounded-lg border border-gray-200 p-8 text-center">
          <p className="text-gray-500">No stocks yet.</p>
          <p className="text-sm text-gray-400 mt-1">
            Search for a stock and add it from its detail page.
          </p>
        </div>
      ) : (
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gray-200 text-xs text-gray-400 uppercase tracking-wide">
              <th className="pb-2 pr-4">Ticker</th>
              <th className="pb-2 pr-4">Score when added</th>
              <th className="pb-2 pr-4">Current score</th>
              <th className="pb-2 pr-4">Change</th>
              <th className="pb-2"></th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.ticker} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 pr-4">
                  <a href={`/stock/${item.ticker}`} className="font-mono text-blue-600 hover:underline font-medium">
                    {item.ticker}
                  </a>
                </td>
                <td className="py-3 pr-4 text-sm text-gray-700">
                  {item.scoreAtAdd ?? '—'}
                </td>
                <td className="py-3 pr-4 text-sm text-gray-700">
                  {item.currentScore ?? '—'}
                </td>
                <td className="py-3 pr-4">
                  <ScoreDelta scoreAtAdd={item.scoreAtAdd} currentScore={item.currentScore} />
                </td>
                <td className="py-3">
                  <RemoveButton ticker={item.ticker} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  )
}
