import {Router} from 'express'
import { protect,adminOnly } from '../middleware/authMiddleware.js'
import {updateRoom, deleteRoom} from '../controller/roomController.js'
import { getAvailability } from '../controller/bookingController.js'

const router  = Router()
router.put('/:id',protect,adminOnly,updateRoom)
router.delete('/:id',protect,adminOnly,deleteRoom)
router.get('/:id/availability', getAvailability);

export default router

