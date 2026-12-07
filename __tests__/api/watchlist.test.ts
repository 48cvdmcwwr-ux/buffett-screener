const mockInsert = jest.fn()
const mockDelete = jest.fn()
const mockEq = jest.fn()
const mockEq2 = jest.fn()
const mockIn = jest.fn()
const mockFrom = jest.fn()
const mockGetUser = jest.fn()

jest.mock('../../lib/supabase/client', () => ({
  createServerClient: () => ({
    auth: { getUser: mockGetUser },
    from: mockFrom,
  }),
}))

function mockRequest(url: string, body?: object, method?: string) {
  return new Request(`http://localhost${url}`, {
    method: method ?? (body ? 'POST' : 'GET'),
    body: body ? JSON.stringify(body) : undefined,
    headers: body ? { 'Content-Type': 'application/json' } : {},
  })
}

const mockUser = { id: 'user-123', email: 'test@example.com' }

const mockWatchlistData = [
  { ticker: 'AAPL', score_at_add: 72 },
]

const mockScoreData = [
  { ticker: 'AAPL', score: 75 },
]

describe('watchlist API', () => {
  beforeEach(() => {
    mockGetUser.mockResolvedValue({ data: { user: mockUser }, error: null })

    // GET /watchlist — first query: watchlist rows
    mockEq.mockReturnValue({ data: mockWatchlistData, error: null })
    // GET /watchlist — second query: score_cache rows via .in()
    mockIn.mockReturnValue({ data: mockScoreData, error: null })

    // DELETE chain: .eq('user_id').eq('ticker')
    mockEq2.mockReturnValue({ eq: jest.fn().mockReturnValue({ data: null, error: null }), data: null, error: null })

    mockInsert.mockReturnValue({ data: null, error: null })
    mockDelete.mockReturnValue({ eq: mockEq2 })

    mockFrom.mockImplementation((table: string) => {
      if (table === 'score_cache') {
        return { select: jest.fn().mockReturnValue({ in: mockIn }) }
      }
      return {
        select: jest.fn().mockReturnValue({ eq: mockEq }),
        insert: mockInsert,
        delete: () => mockDelete(),
      }
    })
  })

  afterEach(() => jest.clearAllMocks())

  it('GET returns 200 with watchlist items', async () => {
    const { GET } = await import('../../app/api/watchlist/route')
    const res = await GET(mockRequest('/api/watchlist'))
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(Array.isArray(body)).toBe(true)
    if (body.length > 0) {
      expect(body[0]).toMatchObject({ ticker: expect.any(String) })
    }
  })

  it('POST returns 201 when item added', async () => {
    const { POST } = await import('../../app/api/watchlist/route')
    const res = await POST(mockRequest('/api/watchlist', { ticker: 'AAPL', score: 72 }))
    expect(res.status).toBe(201)
  })

  it('DELETE returns 200 when item removed', async () => {
    const { DELETE } = await import('../../app/api/watchlist/route')
    const res = await DELETE(mockRequest('/api/watchlist?ticker=AAPL', undefined, 'DELETE'))
    expect(res.status).toBe(200)
  })

  it('GET returns 401 when not authenticated', async () => {
    mockGetUser.mockResolvedValueOnce({ data: { user: null }, error: null })
    const { GET } = await import('../../app/api/watchlist/route')
    const res = await GET(mockRequest('/api/watchlist'))
    expect(res.status).toBe(401)
  })
})
