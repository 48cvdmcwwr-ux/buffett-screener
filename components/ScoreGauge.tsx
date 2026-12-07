interface ScoreGaugeProps {
  score: number
  grade: string
  band: string
}

const bandColour: Record<string, string> = {
  strong: 'text-green-600 border-green-500',
  research: 'text-blue-600 border-blue-500',
  mixed: 'text-yellow-600 border-yellow-500',
  weak: 'text-red-600 border-red-500',
}

const bandLabel: Record<string, string> = {
  strong: 'Strong Buffett candidate',
  research: 'Worth deeper research',
  mixed: 'Mixed signals',
  weak: 'Does not meet criteria',
}

export default function ScoreGauge({ score, grade, band }: ScoreGaugeProps) {
  const colour = bandColour[band] ?? 'text-gray-600 border-gray-500'
  return (
    <div className={`inline-flex flex-col items-center border-4 rounded-full w-40 h-40 justify-center ${colour}`}>
      <span className="text-5xl font-bold">{score}</span>
      <span className="text-2xl font-semibold">{grade}</span>
      <span className="text-xs text-center px-2 mt-1 text-gray-500">{bandLabel[band]}</span>
    </div>
  )
}
