const router = require('express').Router()
router.use(require('./user'))
router.use(require('./groups'));
router.use(require('./message'));

module.exports = router
