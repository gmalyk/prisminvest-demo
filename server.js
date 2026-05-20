import { createRequire } from 'module'
const require = createRequire(import.meta.url)
require('dotenv').config({ path: '.env.local' })

import { setDefaultResultOrder } from 'dns'
setDefaultResultOrder('ipv4first')

import express from 'express'
import nodemailer from 'nodemailer'
import cors from 'cors'

const app = express()
app.use(cors())
app.use(express.json())

// ── Claude proxy (keeps API key server-side in local dev) ─────────────────────
app.post('/api/claude', async (req, res) => {
  const { system, user, maxTokens, stream } = req.body

  const response = await fetch('https://api.anthropic.com/v1/messages', {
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

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    return res.status(response.status).json(err)
  }

  if (stream) {
    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    const reader = response.body.getReader()
    const pump = async () => {
      const { done, value } = await reader.read()
      if (done) { res.end(); return }
      res.write(value)
      pump()
    }
    pump()
  } else {
    const data = await response.json()
    res.status(response.status).json(data)
  }
})

// ── Email ─────────────────────────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'gregmalyk@gmail.com',
    pass: 'ocexzlzryyxmdfez',
  },
})

app.get('/.well-known/appspecific/com.chrome.devtools.json', (req, res) => res.json([]))

app.post('/api/send-email', async (req, res) => {
  const { to, subject, message } = req.body
  if (!to || !subject || !message) {
    return res.status(400).json({ error: 'Missing required fields: to, subject, message' })
  }
  const recipients = Array.isArray(to) ? to.join(', ') : to
  try {
    await transporter.sendMail({
      from: '"Prisminvest AI" <gregmalyk@gmail.com>',
      to: recipients,
      subject,
      text: message,
      html: message.replace(/\n/g, '<br/>'),
    })
    res.json({ success: true })
  } catch (err) {
    console.error('Email error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

app.listen(3001, () => console.log('Dev server running on http://localhost:3001'))
