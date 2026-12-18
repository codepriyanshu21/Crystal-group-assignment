const apiKey = import.meta.env.VITE_GEMINI_API_KEY
const model = import.meta.env.VITE_GEMINI_MODEL || 'gemini-3.6-flash'

export const isGeminiConfigured = Boolean(apiKey)

export async function generateTeamInsight(month, aggregate) {
  if (!isGeminiConfigured) {
    throw new Error('Add VITE_GEMINI_API_KEY to your .env file to enable AI team insights.')
  }

  const prompt = [
    'You are an assistant to a thoughtful people manager.',
    'Use only these team-level monthly performance aggregates; do not infer anything about individuals.',
    'Identify the most useful pattern, compare with last month if available, and give two specific coaching actions.',
    'Keep the tone balanced and practical. Return three short bullet points and no title.',
    `Month: ${month}`,
    `Team aggregates (scores are 1 to 5): ${JSON.stringify(aggregate)}`,
  ].join('\n')

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4, maxOutputTokens: 300 },
      }),
    },
  )

  if (!response.ok) {
    const details = await response.text()
    throw new Error(`Gemini request failed (${response.status}): ${details || response.statusText}`)
  }

  const result = await response.json()
  const text = result.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || '')
    .join('')
    .trim()

  if (!text) throw new Error('Gemini returned no coaching insight. Please try again.')
  return text
}
