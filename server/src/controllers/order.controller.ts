import { Request, Response } from 'express';
import prisma from '../config/database';

// Получить текущего пользователя из БД
const getCurrentUserFromDB = async (telegramId: bigint) => {
  return await prisma.user.findUnique({
    where: { telegramId },
  });
};

// GET /api/orders - получить все заказы (с фильтрацией)
export const getOrders = async (req: Request, res: Response) => {
  try {
    if (!req.telegramUser) {
      return res.status(401).json({ error: 'Пользователь не найден' });
    }

    const { status, limit = 20, offset = 0 } = req.query;

    const where: any = {};
    if (status) {
      where.status = status;
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        customer: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
        bids: {
          include: {
            freelancer: {
              select: {
                id: true,
                username: true,
                firstName: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: Number(limit),
      skip: Number(offset),
    });

    res.json({ orders });
  } catch (error) {
    console.error('Ошибка при получении заказов:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};

// GET /api/orders/:id - получить заказ по ID
export const getOrderById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const order = await prisma.order.findUnique({
      where: { id: Number(id) },
      include: {
        customer: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
          },
        },
        bids: {
          include: {
            freelancer: {
              select: {
                id: true,
                username: true,
                firstName: true,
              },
            },
          },
        },
      },
    });

    if (!order) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }

    res.json({ order });
  } catch (error) {
    console.error('Ошибка при получении заказа:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};

// POST /api/orders - создать новый заказ
export const createOrder = async (req: Request, res: Response) => {
  try {
    if (!req.telegramUser) {
      return res.status(401).json({ error: 'Пользователь не найден' });
    }

    const { title, description, price } = req.body;

    if (!title || !description) {
      return res.status(400).json({ error: 'Заголовок и описание обязательны' });
    }

    const telegramId = BigInt(req.telegramUser.id);
    const user = await getCurrentUserFromDB(telegramId);

    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден в БД' });
    }

    const order = await prisma.order.create({
      data: {
        title,
        description,
        price: price ? Number(price) : null,
        customerId: user.id,
      },
      include: {
        customer: {
          select: {
            id: true,
            username: true,
            firstName: true,
          },
        },
      },
    });

    res.status(201).json({ order });
  } catch (error) {
    console.error('Ошибка при создании заказа:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};

// PUT /api/orders/:id - обновить заказ (только владелец)
export const updateOrder = async (req: Request, res: Response) => {
  try {
    if (!req.telegramUser) {
      return res.status(401).json({ error: 'Пользователь не найден' });
    }

    const { id } = req.params;
    const { title, description, price, status } = req.body;

    const telegramId = BigInt(req.telegramUser.id);
    const user = await getCurrentUserFromDB(telegramId);

    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден в БД' });
    }

    // Проверяем, что заказ принадлежит пользователю
    const order = await prisma.order.findUnique({
      where: { id: Number(id) },
    });

    if (!order) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }

    if (order.customerId !== user.id) {
      return res.status(403).json({ error: 'Нет доступа к этому заказу' });
    }

    const updatedOrder = await prisma.order.update({
      where: { id: Number(id) },
      data: {
        ...(title && { title }),
        ...(description && { description }),
        ...(price !== undefined && { price: Number(price) }),
        ...(status && { status }),
      },
      include: {
        customer: {
          select: {
            id: true,
            username: true,
            firstName: true,
          },
        },
      },
    });

    res.json({ order: updatedOrder });
  } catch (error) {
    console.error('Ошибка при обновлении заказа:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
};