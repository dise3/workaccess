import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

// Загружаем переменные окружения ПЕРВЫМ делом
dotenv.config();

// Убеждаемся, что DATABASE_URL доступен
if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL не найден в переменных окружения. Проверь файл .env');
}

// В Prisma 7 для PostgreSQL URL берется из prisma.config.ts
// Просто создаем стандартный PrismaClient
const prisma = new PrismaClient();

export default prisma;
