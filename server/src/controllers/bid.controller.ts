import { Request, Response } from 'express';
import prisma from '../config/database';

// Получить текущего пользователя из БД
const getCurrentUserFromDB = async (telegramId: bigint) => {
  return await prisma.user.findUnique({
    where: { telegramId },
  });
};

// POST /api/bids - создать отклик на заказ
export const createBid = async (req: Request, res: Response) => {
  try {
    if (!req.telegramUser) {
      return res.status(401).json({ error: 'Пользователь не найден' });
    }

    const { orderId, price, message } = req.body;

    if (!orderId) {
      return res.status(400).json({ error: 'ID заказа обязателен' });
    }

    const telegramId = BigInt(req.telegramUser.id);
    const user = await getCurrentUserFromDB(telegramId);

    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден в БД' });
    }

    // Проверяем, что заказ существует
    const order = await prisma.order.findUnique({
      where: { id: Number(orderId) },
    });

    if (!order) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }

    // Проверяем, что пользователь не является владельцем заказа
    if (order.customerId === user.id) {
      return res.status(403).json({ error: 'Нельзя откликнуться на свой заказ' });
    }

    // Проверяем, что заказ открыт
    if (order.status !== 'open') {
      return res.status(400).json({ error: 'Заказ не принимает отклики' });
    }

    // Проверяем, нет ли уже отклика от этого пользователя
    const existingBid = await prisma.bid.findFirst({
      where: {
        orderId: Number(orderId),
        freelancerId: user.id,
      },
    });

    if (existingBid) {
      return res.status(400).json({ error: 'Вы уже откликнулись на этот заказ' });
    }

    const bid = await prisma.bid.create({
      data: {
        orderId: Number(orderId),
        freelancerId: user.id,
        price: price ? Number(price) : null,
        message: message || null,
      },
      include: {
        freelancer: {
          select: {
            id: true,
            username: true,
            firstName: true,
          },
        },
        order: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    res.status(201).json({ bid });
  } catch (error) {
    console.error('Ошибка при создании отклика:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};

// GET /api/bids/order/:orderId - получить все отклики на заказ
export const getBidsByOrder = async (req: Request, res: Response) => {
  try {
    const { orderId } = req.params;

    const bids = await prisma.bid.findMany({
      where: {
        orderId: Number(orderId),
      },
      include: {
        freelancer: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({ bids });
  } catch (error) {
    console.error('Ошибка при получении откликов:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};

// PUT /api/bids/:id/accept - принять отклик (только владелец заказа)
export const acceptBid = async (req: Request, res: Response) => {
  try {
    if (!req.telegramUser) {
      return res.status(401).json({ error: 'Пользователь не найден' });
    }

    const { id } = req.params;

    const telegramId = BigInt(req.telegramUser.id);
    const user = await getCurrentUserFromDB(telegramId);

    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден в БД' });
    }

    const bid = await prisma.bid.findUnique({
      where: { id: Number(id) },
      include: {
        order: true,
      },
    });

    if (!bid) {
      return res.status(404).json({ error: 'Отклик не найден' });
    }

    // Проверяем, что пользователь является владельцем заказа
    if (bid.order.customerId !== user.id) {
      return res.status(403).json({ error: 'Нет доступа к этому заказу' });
    }

    // Обновляем статус отклика и заказа
    const updatedBid = await prisma.bid.update({
      where: { id: Number(id) },
      data: {
        status: 'accepted',
      },
    });

    // Обновляем статус заказа
    await prisma.order.update({
      where: { id: bid.orderId },
      data: {
        status: 'in_progress',
      },
    });

    // Отклоняем все остальные отклики на этот заказ
    await prisma.bid.updateMany({
      where: {
        orderId: bid.orderId,
        id: {
          not: Number(id),
        },
      },
      data: {
        status: 'rejected',
      },
    });

    res.json({ bid: updatedBid });
  } catch (error) {
    console.error('Ошибка при принятии отклика:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};