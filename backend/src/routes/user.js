const express = require('express')
const router = express.Router()
const user = require('../controllers/user.js')
const { requireAuth, requireAdmin } = require('../middleware/auth.js')

router.post('/register', user.newUser)
router.post('/login', user.login)
router.get('/api/users', requireAuth, user.getUsers)
router.put('/api/users/:id', requireAuth, requireAdmin, user.updateUser)
router.delete('/api/users/:id', requireAuth, requireAdmin, user.deleteUser)
router.put('/api/password', requireAuth, user.updatepassword)

module.exports = router
