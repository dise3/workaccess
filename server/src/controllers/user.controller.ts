import { Request, Response } from 'express';
import prisma from '../config/database';

export const getCurrentUser = async (req: Request, res: Response) => {
  try {
    if (!req.telegramUser) {
      return res.status(401).json({ error: 'Пользователь не найден' });
    }

    const telegramId = BigInt(req.telegramUser.id);

    // Ищем пользователя в БД или создаем нового
    let user = await prisma.user.findUnique({
      where: { telegramId },
    });

    if (!user) {
      // Создаем нового пользователя
      user = await prisma.user.create({
        data: {
          telegramId,
          username: req.telegramUser.username || null,
          firstName: req.telegramUser.first_name || null,
          lastName: req.telegramUser.last_name || null,
        },
      });
    } else {
      // Обновляем данные, если они изменились
      user = await prisma.user.update({
        where: { telegramId },
        data: {
          username: req.telegramUser.username || null,
          firstName: req.telegramUser.first_name || null,
          lastName: req.telegramUser.last_name || null,
        },
      });
    }

    res.json({ user });
  } catch (error) {
    console.error('Ошибка при получении пользователя:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};