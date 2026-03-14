import { useCallback } from 'react'

const RPM_LIMIT = 10     // Gemini 2.5 Flash free tier: 10 requests per minute
const RPD_LIMIT = 250    // Gemini 2.5 Flash free tier: 250 requests per day
const STORAGE_KEY = 'akguardian_ratelimit'

function getState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { minuteRequests: [], dayRequests: [] }
    return JSON.parse(raw)
  } catch {
    return { minuteRequests: [], dayRequests: [] }
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

// Returns { allowed: bool, waitMs: number, reason: string }
function checkAndConsume() {
  const now = Date.now()
  const state = getState()

  // prune timestamps older than 1 minute and 24 hours respectively
  const minuteWindow = now - 60_000
  const dayWindow = now - 86_400_000

  state.minuteRequests = state.minuteRequests.filter(t => t > minuteWindow)
  state.dayRequests = state.dayRequests.filter(t => t > dayWindow)

  if (state.dayRequests.length >= RPD_LIMIT) {
    return { allowed: false, waitMs: 0, reason: `Daily limit reached (${RPD_LIMIT} requests/day on Gemini free tier). Resets in 24h.` }
  }

  if (state.minuteRequests.length >= RPM_LIMIT) {
    const oldest = state.minuteRequests[0]
    const waitMs = 60_000 - (now - oldest) + 500 // +500ms buffer
    return { allowed: false, waitMs, reason: `Rate limit: ${RPM_LIMIT} req/min. Please wait ${Math.ceil(waitMs / 1000)}s.` }
  }

  // consume a slot
  state.minuteRequests.push(now)
  state.dayRequests.push(now)
  saveState(state)

  return { allowed: true, waitMs: 0, reason: null }
}

function getUsageStats() {
  const now = Date.now()
  const state = getState()
  const minuteWindow = now - 60_000
  const dayWindow = now - 86_400_000
  const minuteCount = state.minuteRequests.filter(t => t > minuteWindow).length
  const dayCount = state.dayRequests.filter(t => t > dayWindow).length
  return { minuteCount, dayCount, rpmLimit: RPM_LIMIT, rpdLimit: RPD_LIMIT }
}

export function useRateLimit() {
  const check = useCallback(() => checkAndConsume(), [])
  const stats = useCallback(() => getUsageStats(), [])
  return { check, stats }
}
