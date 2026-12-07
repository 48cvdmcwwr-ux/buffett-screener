const mockFrom = jest.fn()
const mockSelectCache = jest.fn()
const mockSelectConstituents = jest.fn()
const mockGte = jest.fn()
const mockOrder = jest.fn()
const mockIn = jest.fn()

jest.mock('../../lib/supabase/client', () => ({
  createServiceClient: () => ({
    from: mockFrom,
  }),
}))

function mockRequest(url: string) {
  return new Request(`http://localhost${url}`)
}

const makeCriteria = () =>
  Array.from({ length: 8 }, (_, i) => ({
    id: i + 1,
    label: `criterion ${i + 1}`,
    value: 0.1,
    valueLabel: '10%',
    threshold: '≥ 10%',
    status: 'pass',
    pointsEarned: i < 3 ? 10 : 5,
    pointsMax: i < 3 ? 10 : 5,
  }))

const mockCacheData = [
  { ticker: 'AAPL', score: 72, breakdown: { criteria: makeCriteria() } },
  { ticker: 'MSFT', score: 85, breakdown: { criteria: makeCriteria() } },
]

const mockConstituentsData = [
  { ticker: 'AAPL', name: 'Apple', sector: 'Technology' },
  { ticker: 'MSFT', name: 'Microsoft', sector: 'Technology' },
]

describe('GET /api/screen', () => {
  beforeEach(() => {
    mockOrder.mockResolvedValue({ data: mockCacheData, error: null })
    mockGte.mockReturnValue({ order: mockOrder })
    mockSelectCache.mockReturnValue({ gte: mockGte })

    mockIn.mockResolvedValue({ data: mockConstituentsData, error: null })
    mockSelectConstituents.mockReturnValue({ in: mockIn })

    mockFrom.mockImplementation((table: string) => {
      if (table === 'sp500_constituents') return { select: mockSelectConstituents }
      return { select: mockSelectCache }
    })
  })

  afterEach(() => jest.clearAllMocks())

  it('returns 200 with matching stocks when cache has data', async () => {
    const { GET } = await import('../../app/api/screen/route')
    const res = await GET(mockRequest('/api/screen?minScore=60'))
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body).toHaveLength(2)
    body.forEach((item: any) => expect(item.score).toBeGreaterThanOrEqual(60))
  })

  it('returns empty array when cache is empty', async () => {
    mockOrder.mockResolvedValueOnce({ data: [], error: null })
    const { GET } = await import('../../app/api/screen/route')
    const res = await GET(mockRequest('/api/screen?minScore=60'))
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual([])
  })

  it('defaults minScore to 60 when not provided', async () => {
    const { GET } = await import('../../app/api/screen/route')
    await GET(mockRequest('/api/screen'))
    expect(mockGte).toHaveBeenCalledWith('score', 60)
  })

  it('includes topCriteria (3 items) in each row', async () => {
    const { GET } = await import('../../app/api/screen/route')
    const res = await GET(mockRequest('/api/screen?minScore=60'))
    const body = await res.json()
    expect(body[0].topCriteria).toHaveLength(3)
  })
})
