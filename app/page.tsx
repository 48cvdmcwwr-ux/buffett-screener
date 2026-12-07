import StockSearch from '@/components/StockSearch'

export default function HomePage() {
  return (
    <main className="max-w-3xl mx-auto px-4 py-16 text-center">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">
        Invest like Buffett
      </h1>
      <p className="text-lg text-gray-500 mb-10 max-w-xl mx-auto">
        Score any US-listed stock 0–100 against Warren Buffett's 8 value-investing criteria. Find quality companies trading at fair prices.
      </p>

      <div className="max-w-md mx-auto mb-12">
        <StockSearch />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-left">
        <div className="rounded-lg border border-gray-200 p-5">
          <div className="text-2xl font-bold text-blue-600 mb-1">8</div>
          <div className="font-medium text-gray-800 mb-1">Buffett criteria</div>
          <div className="text-sm text-gray-500">ROE, debt, EPS growth, margins, free cash flow, P/E, revenue, FCF conversion</div>
        </div>
        <div className="rounded-lg border border-gray-200 p-5">
          <div className="text-2xl font-bold text-blue-600 mb-1">500+</div>
          <div className="font-medium text-gray-800 mb-1">S&P 500 screened</div>
          <div className="text-sm text-gray-500">Filter the whole index by minimum score. Updated nightly.</div>
        </div>
        <div className="rounded-lg border border-gray-200 p-5">
          <div className="text-2xl font-bold text-blue-600 mb-1">10yr</div>
          <div className="font-medium text-gray-800 mb-1">Historical data</div>
          <div className="text-sm text-gray-500">Trends matter — scores use up to a decade of fundamentals.</div>
        </div>
      </div>

      <div className="mt-12 flex flex-wrap justify-center gap-4">
        <a
          href="/screen"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-6 rounded-lg text-sm transition-colors"
        >
          Browse S&P 500 screener →
        </a>
        <a
          href="/watchlist"
          className="inline-flex items-center gap-2 border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium py-2.5 px-6 rounded-lg text-sm transition-colors"
        >
          My watchlist
        </a>
      </div>
    </main>
  )
}
