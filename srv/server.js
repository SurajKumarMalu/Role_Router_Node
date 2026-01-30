const cds = require('@sap/cds')
const cors = require('cors')
const fs = require('fs')
const path = require('path')

function loadProperties() {
  const file = path.join(__dirname, 'resources', 'config_dev.properties')
  const data = fs.readFileSync(file, 'utf8')

  return Object.fromEntries(
    data.split('\n')
      .filter(l => l.includes('='))
      .map(l => l.split('=').map(v => v.trim()))
  )
}

function decodeJwt(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null

  try {
    const token = authHeader.replace('Bearer ', '')
    const payload = token.split('.')[1]
    const decoded = Buffer.from(payload, 'base64').toString('utf8')
    return JSON.parse(decoded)
  } catch (e) {
    console.error('JWT decode failed:', e)
    return null
  }
}

cds.on('bootstrap', app => {
  app.use(cors({
    origin: ['http://localhost:8080', 'http://localhost:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['*'],
    credentials: true
  }))
})

cds.on('served', () => {
  const app = cds.app
  const config = loadProperties()

  const { adminUrl, userUrl } = config
 
  app.get('/route', async (req, res) => {
    try {
      const jwt = decodeJwt(req.headers.authorization)

      if (!jwt) {
        return res.status(401).send('Unauthorized: JWT missing')
      }

      const scopes = jwt.scope || []
      console.log('JWT scopes:', scopes)

      if (scopes.some(s => s.endsWith('.Admin'))) {
        return res.redirect(302, adminUrl)
      }

      if (scopes.some(s => s.endsWith('.User'))) {
        return res.redirect(302, userUrl)
      }

      return res.status(403).send('Unauthorized: no matching scope')
    }
    catch (e) {
      console.error('JWT decode failed:', e)
      return res.status(403).send('Unauthorized:JWT Token Decode Failed')
    }
  })
})
module.exports = cds.server