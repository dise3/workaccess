// Prisma 7 конфигурация
// В Prisma 7 connection URL должен быть в prisma.config.ts, а не в schema.prisma

// Загружаем переменные окружения (на Vercel они уже доступны через process.env)
// Для локальной разработки можно использовать dotenv, но на Vercel это не нужно
let databaseUrl: string | undefined = process.env.DATABASE_URL;

// Простой экспорт объекта без зависимостей
export default {
  schema: "./prisma/schema.prisma",
  datasource: {
    url: databaseUrl,
  },
};
