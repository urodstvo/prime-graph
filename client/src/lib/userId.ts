const USER_ID_KEY = 'primegraph_user_id'

export const getOrCreateUserId = () => {
  const existing = localStorage.getItem(USER_ID_KEY)
  if (existing) return existing

  const generated =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `pg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`

  localStorage.setItem(USER_ID_KEY, generated)
  return generated
}

