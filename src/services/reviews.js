import { createDemoReviews } from '../data/team.js'

const tableName = 'monthly_reviews'
const localStorageKey = 'northstar-monthly-reviews-v1'
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '')
const supabaseApiKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY 
const hasSupabaseUrl = Boolean(supabaseUrl)
const hasSupabaseApiKey = Boolean(supabaseApiKey)

export const isSupabaseConfigured = hasSupabaseUrl && hasSupabaseApiKey

function assertSupabaseConfiguration() {
  if (hasSupabaseUrl !== hasSupabaseApiKey) {
    throw new Error('Supabase setup is incomplete. Configure VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.')
  }
}

function getHeaders(extra = {}) {
  const headers = {
    apikey: supabaseApiKey,
    'Content-Type': 'application/json',
    ...extra,
  }
  const isLegacyJwtKey = supabaseApiKey?.startsWith('eyJ')

  if (isLegacyJwtKey) {
    headers.Authorization = `Bearer ${supabaseApiKey}`
  }

  return headers
}

async function supabaseRequest(path, options = {}) {
  const response = await fetch(`${supabaseUrl}/rest/v1/${tableName}${path}`, {
    ...options,
    headers: getHeaders(options.headers),
  })

  if (!response.ok) {
    const details = await response.text()
    throw new Error(
      `Supabase request failed (${response.status}): ${details || response.statusText}`,
    )
  }

  if (response.status === 204) return null
  return response.json()
}

function readLocalReviews() {
  const storedReviews = localStorage.getItem(localStorageKey)
  if (storedReviews === null) {
    const demoReviews = createDemoReviews()
    localStorage.setItem(localStorageKey, JSON.stringify(demoReviews))
    return demoReviews
  }

  const parsedReviews = JSON.parse(storedReviews)
  if (!Array.isArray(parsedReviews)) {
    throw new Error('Local check-in data is invalid. Clear this site’s local storage to reset it.')
  }
  return parsedReviews
}

export async function listReviews() {
  assertSupabaseConfiguration()
  if (!isSupabaseConfigured) {
    return readLocalReviews().sort((a, b) => b.review_month.localeCompare(a.review_month))
  }

  return supabaseRequest('?select=*&order=review_month.desc,created_at.desc')
}

export async function saveReview(review) {
  assertSupabaseConfiguration()
  const payload = {
    ...review,
    created_at: new Date().toISOString(),
  }

  if (!isSupabaseConfigured) {
    const currentReviews = readLocalReviews()
    const updatedReviews = [
      payload,
      ...currentReviews.filter(
        (item) =>
          !(
            item.employee_id === payload.employee_id &&
            item.review_month.slice(0, 7) === payload.review_month.slice(0, 7)
          ),
      ),
    ]
    localStorage.setItem(localStorageKey, JSON.stringify(updatedReviews))
    return payload
  }

  const rows = await supabaseRequest('?on_conflict=employee_id,review_month', {
    method: 'POST',
    headers: {
      Prefer: 'resolution=merge-duplicates,return=representation',
    },
    body: JSON.stringify(payload),
  })

  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error('Supabase saved the check-in but did not return the saved row.')
  }
  return rows[0]
}
