const express = require('express')
const router = express.Router()
const group = require('../controllers/groups.js')
const { requireAuth } = require('../middleware/auth.js')

router.get('/api/mygroups', requireAuth, group.getMyGroups)
router.get('/api/mygroups/:gid', requireAuth, group.verifyGroupAccess, group.getGroupMembers)
router.get('/api/groupsmember', requireAuth, group.getMemberGroups)
router.post('/api/mygroups', requireAuth, group.createGroup)
router.put('/api/mygroups/:gid/:uid', requireAuth, group.verifyGroupOwner, group.addUserToGroup)
router.delete('/api/mygroups/:gid/:uid', requireAuth, group.verifyGroupOwner, group.removeUserFromGroup)

module.exports = router
