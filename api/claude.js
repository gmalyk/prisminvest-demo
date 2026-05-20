export const config = { runtime: 'edge' }

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages'

export default async function handler(req) {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  const { system, user, maxTokens, stream } = await req.json()

  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: maxTokens || 1500,
      system,
      messages: [{ role: 'user', content: user }],
      ...(stream && { stream: true }),
    }),
  })

  if (stream) {
    return new Response(response.body, {
      status: response.status,
      headers: { 'Content-Type': 'text/event-stream' },
    })
  }

  const data = await response.json()
  return Response.json(data, { status: response.status })
}
