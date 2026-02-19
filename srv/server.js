const cds = require('@sap/cds')
const cors = require('cors')

function decodeJwt(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null
  try {
    const token = authHeader.replace('Bearer ', '')
    const payload = token.split('.')[1]
    return JSON.parse(Buffer.from(payload, 'base64').toString('utf8'))
  } catch (e) {
    console.error('JWT decode failed', e)
    return null
  }
}

cds.on('bootstrap', app => {
  app.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:8080'],
    credentials: true
  }))
})

cds.on('served', () => {
  const app = cds.app

  app.get('/route', async (req, res) => {
    const jwt = decodeJwt(req.headers.authorization)

    if (!jwt || !jwt.scope) {
      return res.status(401).send('JWT missing')
    }

    const scopes = Array.isArray(jwt.scope)
      ? jwt.scope
      : jwt.scope.split(' ')

    try {
      const routes = await cds.run(
        SELECT.from('my.app.RoleRoute').where({ active: true })
      )

      for (const r of routes) {
        if (scopes.some(s => s.endsWith(r.roleSuffix))) {
          return res.redirect(302, r.redirectUrl)
        }
      }

      return res.status(403).send('No matching role found')
    } catch (err) {
      console.error('Routing error:', err)
      return res.status(500).send('Routing failed')
    }
  })
})

module.exports = cds.server