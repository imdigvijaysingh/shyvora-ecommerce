const express = require('express');
const router = express.Router();
const { getCmsContent, updateCmsContent } = require('../controllers/cmsController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', getCmsContent);
router.put('/', protect, admin, updateCmsContent);

module.exports = router;
