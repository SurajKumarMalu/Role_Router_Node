
const cds = require('@sap/cds')
module.exports = cds.service.impl(function () {

  const { RoleRoute } = this.entities

  /**
   * Before CREATE
   */
  this.before('CREATE', RoleRoute, req => {
    const { roleSuffix, redirectUrl } = req.data

    if (!roleSuffix) {
      req.reject(400, 'roleSuffix is mandatory')
    }

    if (!redirectUrl) {
      req.reject(400, 'redirectUrl is mandatory')
    }

    if (!redirectUrl.startsWith('http')) {
      req.reject(400, 'redirectUrl must be a valid URL')
    }
  })

  /**
   * Before UPDATE / PATCH
   */
  this.before(['UPDATE'], RoleRoute, req => {
    if (req.data.redirectUrl && !req.data.redirectUrl.startsWith('http')) {
      req.reject(400, 'redirectUrl must be a valid URL')
    }
  })

  /**
   * Prevent duplicate roleSuffix
   */
  this.before('CREATE', RoleRoute, async req => {
    const existing = await SELECT.one
      .from(RoleRoute)
      .where({ roleSuffix: req.data.roleSuffix })

    if (existing) {
      req.reject(409, `Role ${req.data.roleSuffix} already exists`)
    }
  })

})