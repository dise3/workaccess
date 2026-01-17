import { Router } from 'express';
import { verifyTelegramWebApp } from '../middleware/telegram.middleware';
import {
  getOrders,
  getOrderById,
  createOrder,
  updateOrder,
} from '../controllers/order.controller';

const router = Router();

router.use(verifyTelegramWebApp);

router.get('/', getOrders);
router.get('/:id', getOrderById);
router.post('/', createOrder);
router.put('/:id', updateOrder);

export default router;