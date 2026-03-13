type GraphPoint = { x: number; y: number }

type GraphPayload = {
  id: string
  title: string
  points: GraphPoint[]
  updatedAt: string
}

type GraphSummary = {
  id: string
  title: string
  updatedAt: string
}

type Env = {
  GRAPHS: KVNamespace
}

const json = (data: unknown, status = 200, headers: HeadersInit = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  })

const ALLOWED_ORIGINS = ['https://urodstvo.github.io', "http://localhost:5173", "http://127.0.0.1:5173"]

const withCors = (request: Request, env: Env) => {
  const origins = ALLOWED_ORIGINS
  const origin = request.headers.get('Origin') || ''
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'GET, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  }

  if (origins.length === 0 || origins.includes('*')) {
    headers['Access-Control-Allow-Origin'] = '*'
  } else if (origin && origins.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin
    headers['Vary'] = 'Origin'
  }

  return headers
}

const readGraph = async (env: Env, id: string): Promise<GraphPayload | null> => {
  const raw = await env.GRAPHS.get(id)
  if (!raw) return null
  try {
    const payload = JSON.parse(raw) as GraphPayload
    if (!payload.id) payload.id = id
    return payload
  } catch {
    return null
  }
}

const listGraphs = async (env: Env): Promise<GraphSummary[]> => {
  const keys = await env.GRAPHS.list({ limit: 1000 })
  const payloads = await Promise.all(keys.keys.map((key) => readGraph(env, key.name)))
  return payloads
    .filter((item): item is GraphPayload => Boolean(item))
    .map(({ id, title, updatedAt }) => ({ id, title, updatedAt }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)
    const corsHeaders = withCors(request, env)

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders })
    }

    if (url.pathname === '/health') {
      return json({ status: 'ok' }, 200, corsHeaders)
    }

    if (url.pathname === '/graphs' && request.method === 'GET') {
      const graphs = await listGraphs(env)
      return json(graphs, 200, corsHeaders)
    }

    if (url.pathname.startsWith('/graphs/')) {
      const id = decodeURIComponent(url.pathname.replace('/graphs/', '').trim())
      if (!id) {
        return json({ error: 'missing graph id' }, 400, corsHeaders)
      }

      if (request.method === 'GET') {
        const graph = await readGraph(env, id)
        if (!graph) return json({ error: 'graph not found' }, 404, corsHeaders)
        return json(graph, 200, corsHeaders)
      }

      if (request.method === 'PUT') {
        const payload = (await request.json()) as GraphPayload
        payload.id = id
        if (!payload.updatedAt) payload.updatedAt = new Date().toISOString()
        await env.GRAPHS.put(id, JSON.stringify(payload))
        return json({ status: 'ok' }, 200, corsHeaders)
      }

      if (request.method === 'DELETE') {
        await env.GRAPHS.delete(id)
        return json({ status: 'ok' }, 200, corsHeaders)
      }

      return json({ error: 'method not allowed' }, 405, corsHeaders)
    }

    return json({ error: 'not found' }, 404, corsHeaders)
  },
}
