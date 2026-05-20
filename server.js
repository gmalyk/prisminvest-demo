import { setDefaultResultOrder } from 'dns'
setDefaultResultOrder('ipv4first') // prevent EHOSTUNREACH on networks without IPv6 routing

import express from 'express'
import nodemailer from 'nodemailer'
import cors from 'cors'

const app = express()
app.use(cors())
app.use(express.json())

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

app.listen(3001, () => console.log('Email server running on http://localhost:3001'))
