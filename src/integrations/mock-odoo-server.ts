import http from 'http'

const PORT = parseInt(process.env.MOCK_ODOO_PORT || '4000')
const API_KEY = process.env.ODOO_API_KEY || 'odoo_mock_key_123'

const employees = [
  {
    id: 'odoo-001',
    name: 'Серік Болатов',
    email: 'serik.bolatov@dental.kz',
    specialty: 'Имплантолог',
    experience: 15,
    bio: 'Синхрондалған Odoo дәрігері — имплантология',
  },
  {
    id: 'odoo-002',
    name: 'Алма Төлеуова',
    email: 'alma.toleuova@dental.kz',
    specialty: 'Пародонтолог',
    experience: 9,
    bio: 'Синхрондалған Odoo дәрігері — қызыл иек емдеу',
  },
]

const server = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json')

  if (req.url === '/api/employees' && req.method === 'GET') {
    const apiKey = req.headers['x-api-key']
    if (apiKey !== API_KEY) {
      res.writeHead(401)
      res.end(JSON.stringify({ error: 'Invalid API key' }))
      return
    }

    const simulateError = req.headers['x-simulate-error']
    if (simulateError === '500') {
      res.writeHead(500)
      res.end(JSON.stringify({ error: 'Internal server error' }))
      return
    }
    if (simulateError === 'timeout') {
      return // never respond — client will timeout
    }

    res.writeHead(200)
    res.end(JSON.stringify({ employees, total: employees.length }))
    return
  }

  if (req.url === '/health') {
    res.writeHead(200)
    res.end(JSON.stringify({ status: 'ok' }))
    return
  }

  res.writeHead(404)
  res.end(JSON.stringify({ error: 'Not found' }))
})

server.listen(PORT, () => {
  console.log(`Mock Odoo server running on http://localhost:${PORT}`)
})
