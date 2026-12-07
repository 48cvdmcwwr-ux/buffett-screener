import { notFound } from 'next/navigation'
import { fetchStockData, FMPNotFoundError } from '@/lib/fmp/client'
import { computeBuffettScore } from '@/lib/buffett/score'
import ScoreGauge from '@/components/ScoreGauge'
import CriterionRow from '@/components/CriterionRow'

export default async function StockPage({ params }: { params: { ticker: string } }) {
  try {
    const data = await fetchStockData(params.ticker.toUpperCase())
    const result = computeBuffettScore(data)

    return (
      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">{data.companyName}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {data.sector} · <span className="font-mono">{result.ticker}</span> · ${data.currentPrice.toFixed(2)}
          </p>
        </div>

        <div className="flex items-center gap-6 mb-8">
          <ScoreGauge score={result.totalScore} grade={result.grade} band={result.band} />
          <div>
            <p className="text-lg font-semibold text-gray-800">Buffett Score</p>
            <p className="text-sm text-gray-500">Based on 8 criteria from Warren Buffett's value-investing framework</p>
            {result.limitedHistory && (
              <span className="mt-2 inline-block text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded font-medium">
                Limited history — fewer than 10 years of data
              </span>
            )}
          </div>
        </div>

        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gray-200 text-xs text-gray-400 uppercase tracking-wide">
              <th className="pb-2 pr-4">Criterion</th>
              <th className="pb-2 pr-4">Value</th>
              <th className="pb-2 pr-4">Threshold</th>
              <th className="pb-2 pr-4">Status</th>
              <th className="pb-2">Points</th>
            </tr>
          </thead>
          <tbody>
            {result.criteria.map(c => <CriterionRow key={c.id} result={c} />)}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={4} className="pt-3 text-sm font-semibold text-gray-700">Total</td>
              <td className="pt-3 text-sm font-bold text-gray-900">{result.totalScore}/100</td>
            </tr>
          </tfoot>
        </table>
      </main>
    )
  } catch (err) {
    if (err instanceof FMPNotFoundError) notFound()
    throw err
  }
}
