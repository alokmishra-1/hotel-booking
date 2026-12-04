const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { getStats, getAdminHotels } = require('../controllers/adminController');

// Is file ke saare routes admin-only hain
router.use(protect, adminOnly);

router.get('/stats', getStats);
router.get('/hotel', getAdminHotels);

module.exports = router;