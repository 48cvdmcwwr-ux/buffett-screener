import type { CriterionResult } from '@/lib/buffett/types'

const statusStyle: Record<string, string> = {
  pass: 'bg-green-100 text-green-800',
  partial: 'bg-yellow-100 text-yellow-800',
  fail: 'bg-red-100 text-red-800',
}

export default function CriterionRow({ result }: { result: CriterionResult }) {
  return (
    <tr className="border-b border-gray-100">
      <td className="py-2 pr-4 text-sm font-medium text-gray-900">{result.label}</td>
      <td className="py-2 pr-4 text-sm text-gray-700 tabular-nums">{result.valueLabel}</td>
      <td className="py-2 pr-4 text-sm text-gray-500">{result.threshold}</td>
      <td className="py-2 pr-4">
        <span className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${statusStyle[result.status]}`}>
          {result.status}
        </span>
      </td>
      <td className="py-2 text-sm tabular-nums text-gray-700">
        {result.pointsEarned}/{result.pointsMax}
        {result.yearsAvailable !== undefined && result.yearsAvailable < 10 && (
          <span className="ml-1 text-xs text-gray-400">({result.yearsAvailable}yr)</span>
        )}
      </td>
    </tr>
  )
}
