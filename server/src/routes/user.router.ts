import { Router } from 'express';
import { verifyTelegramWebApp } from '../middleware/telegram.middleware';
import { getCurrentUser } from '../controllers/user.controller';

const router = Router();

router.use(verifyTelegramWebApp);

router.get('/me', getCurrentUser);

export default router;