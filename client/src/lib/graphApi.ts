export type GraphPoint = { x: number; y: number }

export type GraphPayload = {
  id: string
  title: string
  points: GraphPoint[]
  updatedAt: string
}

export type GraphSummary = {
  id: string
  title: string
  updatedAt: string
}

const STORAGE_KEY = 'primegraph_local_graphs'
const API_BASE = import.meta.env.VITE_KV_API_BASE?.trim()

const loadLocalGraphs = (): Record<string, GraphPayload> => {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return {}
  try {
    return JSON.parse(raw) as Record<string, GraphPayload>
  } catch {
    return {}
  }
}

const saveLocalGraphs = (graphs: Record<string, GraphPayload>) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(graphs))
}

export const listGraphs = async (): Promise<GraphSummary[]> => {
  if (!API_BASE) {
    const graphs = loadLocalGraphs()
    return Object.values(graphs)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .map(({ id, title, updatedAt }) => ({ id, title, updatedAt }))
  }

  const response = await fetch(`${API_BASE}/graphs`)
  if (!response.ok) throw new Error('Не удалось загрузить список графиков')
  return (await response.json()) as GraphSummary[]
}

export const getGraphById = async (id: string): Promise<GraphPayload | null> => {
  if (!API_BASE) {
    const graphs = loadLocalGraphs()
    return graphs[id] ?? null
  }

  const response = await fetch(`${API_BASE}/graphs/${encodeURIComponent(id)}`)
  if (response.status === 404) return null
  if (!response.ok) throw new Error('Не удалось загрузить график')
  return (await response.json()) as GraphPayload
}

export const saveGraphById = async (payload: GraphPayload) => {
  if (!API_BASE) {
    const graphs = loadLocalGraphs()
    graphs[payload.id] = payload
    saveLocalGraphs(graphs)
    return
  }

  const response = await fetch(`${API_BASE}/graphs/${encodeURIComponent(payload.id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!response.ok) throw new Error('Не удалось сохранить график')
}

export const deleteGraphById = async (id: string) => {
  if (!API_BASE) {
    const graphs = loadLocalGraphs()
    delete graphs[id]
    saveLocalGraphs(graphs)
    return
  }

  const response = await fetch(`${API_BASE}/graphs/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  })

  if (!response.ok) throw new Error('Не удалось снять публикацию')
}

