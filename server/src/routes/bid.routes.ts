import { Router } from 'express';
import { verifyTelegramWebApp } from '../middleware/telegram.middleware';
import {
  createBid,
  getBidsByOrder,
  acceptBid,
} from '../controllers/bid.controller';

const router = Router();

router.use(verifyTelegramWebApp);

router.post('/', createBid);
router.get('/order/:orderId', getBidsByOrder);
router.put('/:id/accept', acceptBid);

export default router;