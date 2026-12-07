'use client'

import { useState, useEffect, useRef } from 'react'

interface ScreenResult {
  ticker: string
  name: string
  sector: string
  score: number
  topCriteria: string[]
}

const bandColour = (score: number) => {
  if (score >= 80) return 'bg-green-100 text-green-800'
  if (score >= 60) return 'bg-blue-100 text-blue-800'
  if (score >= 40) return 'bg-yellow-100 text-yellow-800'
  return 'bg-red-100 text-red-800'
}

export default function ScreenPage() {
  const [minScore, setMinScore] = useState(60)
  const [results, setResults] = useState<ScreenResult[] | null>(null)
  const [loading, setLoading] = useState(false)
  const debounce = useRef<NodeJS.Timeout>()

  useEffect(() => {
    clearTimeout(debounce.current)
    debounce.current = setTimeout(async () => {
      setLoading(true)
      const res = await fetch(`/api/screen?minScore=${minScore}`)
      setResults(await res.json())
      setLoading(false)
    }, 500)
    return () => clearTimeout(debounce.current)
  }, [minScore])

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">S&P 500 Screener</h1>
      <p className="text-sm text-gray-500 mb-6">Filter S&P 500 stocks by minimum Buffett Score (0–100)</p>

      <div className="mb-6 flex items-center gap-4">
        <label className="text-sm font-medium text-gray-700">Min Score: {minScore}</label>
        <input
          type="range"
          min={0}
          max={100}
          value={minScore}
          onChange={e => setMinScore(Number(e.target.value))}
          className="w-56"
        />
      </div>

      {loading && <p className="text-sm text-gray-400">Loading…</p>}

      {!loading && results !== null && results.length === 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-center">
          <p className="font-medium text-amber-800">Scores are being computed — check back in a few minutes.</p>
          <p className="text-sm text-amber-600 mt-1">The nightly batch job populates this page automatically.</p>
        </div>
      )}

      {!loading && results && results.length > 0 && (
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gray-200 text-xs text-gray-400 uppercase tracking-wide">
              <th className="pb-2 pr-4">Ticker</th>
              <th className="pb-2 pr-4">Company</th>
              <th className="pb-2 pr-4">Sector</th>
              <th className="pb-2 pr-4">Score</th>
              <th className="pb-2">Top strengths</th>
            </tr>
          </thead>
          <tbody>
            {results.map(r => (
              <tr key={r.ticker} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-2 pr-4">
                  <a href={`/stock/${r.ticker}`} className="font-mono text-blue-600 hover:underline font-medium">
                    {r.ticker}
                  </a>
                </td>
                <td className="py-2 pr-4 text-sm text-gray-800">{r.name}</td>
                <td className="py-2 pr-4 text-sm text-gray-500">{r.sector}</td>
                <td className="py-2 pr-4">
                  <span className={`px-2 py-0.5 rounded text-xs font-semibold ${bandColour(r.score)}`}>
                    {r.score}
                  </span>
                </td>
                <td className="py-2 text-sm text-gray-500">{r.topCriteria.join(' · ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  )
}
