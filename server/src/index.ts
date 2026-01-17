import TelegramBot from 'node-telegram-bot-api';
import dotenv from 'dotenv';
import express  from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import userRouter from './routes/user.router';
import orderRouter from './routes/order.routes';
import bidRouter from './routes/bid.routes';

// Получение __dirname для ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);


dotenv.config();

// Telegram Bot - только для локальной разработки (polling не работает в serverless)
let bot: TelegramBot | null = null;

if (!process.env.VERCEL) {
  const token = process.env.BOT_TOKEN;
  
  if (token) {
    bot = new TelegramBot(token, { polling: true });
    
    bot.onText(/\/start/, (msg) => {
      const chatId = msg.chat.id;
      const webAppUrl = process.env.WEB_APP_URL || 'https://yourdomain.com';
      
      const button = {
        text: 'Открыть приложение',
        web_app: { url: webAppUrl }
      };
      
      bot!.sendMessage(chatId, 'Добро пожаловать на фриланс биржу! Нажмите кнопку ниже, чтобы открыть приложение.', {
        reply_markup: {
          inline_keyboard: [[button]]
        }
      });
    });
  }
}

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// На Vercel роуты уже идут через /api, поэтому здесь без префикса
// Локально используем префикс /api
const apiPrefix = process.env.VERCEL ? '' : '/api';

// Health check endpoint (без авторизации)
app.get(`${apiPrefix}/health`, (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Routes
app.use(`${apiPrefix}/users`, userRouter);
app.use(`${apiPrefix}/orders`, orderRouter);
app.use(`${apiPrefix}/bids`, bidRouter);

// Раздача статики фронтенда (только в production)
// Важно: после API роутов, чтобы не перехватывать /api/*
if (process.env.NODE_ENV === 'production') {
  const clientPath = path.join(__dirname, '../public');
  app.use(express.static(clientPath));
  
  // Fallback для SPA роутинга (только для не-API путей)
  app.get('*', (req, res, next) => {
    // Пропускаем API роуты
    if (req.path.startsWith('/api/')) {
      return next();
    }
    res.sendFile(path.join(clientPath, 'index.html'));
  });
}

// Экспорт для Vercel
export default app;

// Локальная разработка
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server start on port ${PORT}`)
  });
}