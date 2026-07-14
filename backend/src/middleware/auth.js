const jws = require('jws')
const userModel = require('../models/users.js')
require('mandatoryenv').load(['TOKENSECRET'])
const { TOKENSECRET } = process.env

async function requireAuth(req, res, next) {
  if (!req.headers || !('x-access-token' in req.headers)) {
    return res.status(403).json({ message: 'Token missing' })
  }
  if (!jws.verify(req.headers['x-access-token'], 'HS256', TOKENSECRET)) {
    return res.status(403).json({ message: 'Token invalid' })
  }
  const email = jws.decode(req.headers['x-access-token']).payload
  const user = await userModel.findOne({ where: { email } })
  if (!user) {
    return res.status(401).json({ status: false, message: 'Utilisateur non trouvé dans la base de données.' })
  }
  req.currentUser = user
  next()
}

async function requireAdmin(req, res, next) {
  if (!req.currentUser) {
    return res.status(403).json({ message: 'Not authenticated' })
  }
  if (!req.currentUser.isAdmin) {
    return res.status(403).json({ message: 'Vous n\'êtes pas administrateur' })
  }
  next()
}

module.exports = { requireAuth, requireAdmin }
