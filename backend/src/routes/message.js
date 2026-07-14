const express = require('express')
const router = express.Router()
const messageController = require('../controllers/message.js')
const { requireAuth } = require('../middleware/auth.js')

router.get('/api/messages/:gid', requireAuth, messageController.verifieMember, messageController.listMessages)
router.post('/api/messages/:gid', requireAuth, messageController.verifieMember, messageController.addMessage)

module.exports = router
