import {Router} from 'express';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import { getStats, getAdminHotels } from '../controller/adminController.js';

const router = Router();

// Is file ke saare routes admin-only hain
router.use(protect, adminOnly);

router.get('/stats', getStats);
router.get('/hotel', getAdminHotels);

export default router