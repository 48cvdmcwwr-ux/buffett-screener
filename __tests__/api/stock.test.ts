import { FMPRateLimitError, FMPNotFoundError } from '../../lib/fmp/client'

jest.mock('../../lib/fmp/client', () => ({
  fetchStockData: jest.fn(),
  FMPRateLimitError: class FMPRateLimitError extends Error {
    constructor() { super('rate limit') }
  },
  FMPNotFoundError: class FMPNotFoundError extends Error {
    constructor() { super('not found') }
  },
}))

jest.mock('../../lib/buffett/score', () => ({
  computeBuffettScore: jest.fn(),
}))

import { fetchStockData } from '../../lib/fmp/client'
import { computeBuffettScore } from '../../lib/buffett/score'

const mockFetchStockData = fetchStockData as jest.MockedFunction<typeof fetchStockData>
const mockComputeBuffettScore = computeBuffettScore as jest.MockedFunction<typeof computeBuffettScore>

function mockRequest(url: string) {
  return new Request(`http://localhost${url}`)
}

const mockFinancialData = {
  ticker: 'AAPL',
  companyName: 'Apple Inc.',
  sector: 'Technology',
  currentPrice: 185,
  annuals: [],
}

const mockScoreResult = {
  ticker: 'AAPL',
  totalScore: 75,
  band: 'research' as const,
  grade: 'B' as const,
  criteria: Array.from({ length: 8 }, (_, i) => ({
    id: i + 1,
    label: `criterion ${i + 1}`,
    value: 0.1,
    valueLabel: '10%',
    threshold: '≥ 10%',
    status: 'pass' as const,
    pointsEarned: 10,
    pointsMax: 10,
  })),
  limitedHistory: false,
}

describe('GET /api/stock/[ticker]', () => {
  beforeEach(() => {
    mockFetchStockData.mockResolvedValue(mockFinancialData as any)
    mockComputeBuffettScore.mockReturnValue(mockScoreResult)
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('returns 200 with score result for valid ticker', async () => {
    const { GET } = await import('../../app/api/stock/[ticker]/route')
    const res = await GET(mockRequest('/api/stock/AAPL'), { params: { ticker: 'AAPL' } })
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.ticker).toBe('AAPL')
    expect(body.criteria).toHaveLength(8)
  })

  it('returns 503 with Retry-After header when FMP rate-limited', async () => {
    const { FMPRateLimitError: RateErr } = jest.requireMock('../../lib/fmp/client')
    mockFetchStockData.mockRejectedValueOnce(new RateErr())
    const { GET } = await import('../../app/api/stock/[ticker]/route')
    const res = await GET(mockRequest('/api/stock/AAPL'), { params: { ticker: 'AAPL' } })
    expect(res.status).toBe(503)
    expect(res.headers.get('Retry-After')).toBe('60')
  })

  it('returns 404 with error message when ticker not found', async () => {
    const { FMPNotFoundError: NotFoundErr } = jest.requireMock('../../lib/fmp/client')
    mockFetchStockData.mockRejectedValueOnce(new NotFoundErr())
    const { GET } = await import('../../app/api/stock/[ticker]/route')
    const res = await GET(mockRequest('/api/stock/ZZZZ'), { params: { ticker: 'ZZZZ' } })
    expect(res.status).toBe(404)
    const body = await res.json()
    expect(body.error).toBe('Ticker not found')
  })
})
