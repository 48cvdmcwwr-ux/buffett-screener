'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'

interface SearchResult {
  ticker: string
  name: string
}

export default function StockSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [open, setOpen] = useState(false)
  const debounce = useRef<NodeJS.Timeout>()
  const router = useRouter()

  useEffect(() => {
    clearTimeout(debounce.current)
    if (!query.trim()) { setResults([]); setOpen(false); return }
    debounce.current = setTimeout(async () => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`)
      const data: SearchResult[] = await res.json()
      setResults(data)
      setOpen(data.length > 0)
    }, 300)
    return () => clearTimeout(debounce.current)
  }, [query])

  function pick(ticker: string) {
    setOpen(false)
    setQuery('')
    router.push(`/stock/${ticker}`)
  }

  return (
    <div className="relative w-full max-w-sm">
      <input
        type="text"
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Search ticker or company…"
        className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {open && (
        <ul className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {results.map(r => (
            <li key={r.ticker}>
              <button
                onClick={() => pick(r.ticker)}
                className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex justify-between"
              >
                <span className="font-medium">{r.ticker}</span>
                <span className="text-gray-500 truncate ml-2">{r.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
