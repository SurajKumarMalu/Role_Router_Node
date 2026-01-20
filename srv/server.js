const cds = require('@sap/cds')
const cors = require('cors')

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
 app.get('/route', async (req, res) => {
    try {
      const authInfo = req.authInfo   

      if (!authInfo) {
        return res.status(403).send('Unauthorized: Token not found in request')
      }

      const scopes = authInfo.scopes || []

      let redirectUrl = ''

      if (scopes.some(s => s.endsWith('.Admin'))) {
        redirectUrl = process.env.REDIRECT_ADMIN_URL
      } 
      else if (scopes.some(s => s.endsWith('.User'))) {
        redirectUrl = process.env.REDIRECT_USER_URL
      }

      if (!redirectUrl) {
        return res
          .status(403)
          .send('Unauthorized: User does not have access to target url')
      }

      return res.redirect(302, redirectUrl)

    } catch (err) {
      console.error('Route error:', err)
      return res.status(500).send('Internal Server Error')
    }
  })
})
module.exports = cds.server