import { useEffect, useState } from 'react';
import { api } from '../config/api';
import type { Order } from '../types';
import OrderCard from './OrderCard';

export default function OrderList() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get<{ orders: Order[] }>('/orders');
      setOrders(response.orders);
    } catch (err) {
      console.error('Ошибка загрузки заказов:', err);
      const errorMessage = err instanceof Error ? err.message : 'Ошибка загрузки заказов';
      setError(errorMessage);
      // Для разработки: если нет Telegram данных, показываем сообщение
      if (errorMessage.includes('Telegram initData')) {
        setError('Для работы приложения нужен Telegram Mini App. Запустите через Telegram бота.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-gray-500">Загрузка...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800 font-semibold mb-2">Ошибка:</p>
        <p className="text-red-700 mb-4">{error}</p>
        {error.includes('Telegram initData') && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
            <p className="text-yellow-800 text-sm">
              💡 Для работы приложения нужен Telegram Mini App. 
              Запустите приложение через Telegram бота или используйте ngrok для тестирования.
            </p>
          </div>
        )}
        <button
          onClick={loadOrders}
          className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
        >
          Попробовать снова
        </button>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        Заказов пока нет
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} onUpdate={loadOrders} />
      ))}
    </div>
  );
}

