import { Request, Response, NextFunction } from "express";
import crypto from 'crypto';

interface TelegramUser {
    id : number;
    first_name: string;
    last_name? : string;
    username? : string;
    launguage_code? : string;
}

declare global {
    namespace Express {
    interface Request {
        telegramUser?: TelegramUser;
    }
    }
}
export const verifyTelegramWebApp = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const initData = req.headers['x-telegram-init-data'] as string;
    const botToken = process.env.BOT_TOKEN;
    if (!initData) {
    return res.status(401).json({ error: 'Telegram initData не предоставлен' });
    }
  
    if (!botToken) {
    return res.status(500).json({ error: 'BOT_TOKEN не настроен' });
    }
  
    try {
    const urlParams = new URLSearchParams(initData);
    const hash = urlParams.get('hash');
    urlParams.delete('hash');

    const dataCheckString = Array.from(urlParams.entries())
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, value]) => `${key}=${value}`)
        .join('\n');

      // Создаем секретный ключ из токена бота
    const secretKey = crypto
        .createHmac('sha256', 'WebAppData')
        .update(botToken)
        .digest();
  
      // Вычисляем hash
    const calculatedHash = crypto
        .createHmac('sha256', secretKey)
        .update(dataCheckString)
        .digest('hex');
  
      // Проверяем подпись
    if (calculatedHash !== hash) {
        return res.status(401).json({ error: 'Неверная подпись Telegram данных' });
    }
  
      // Парсим данные пользователя
    const userStr = urlParams.get('user');
    if (userStr) {
        req.telegramUser = JSON.parse(decodeURIComponent(userStr));
    }
  
    next();
    } catch (error) {
    return res.status(400).json({ error: 'Ошибка при проверке данных Telegram' });
    }
};