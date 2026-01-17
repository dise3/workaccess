import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../config/api';
import type { Order } from '../types';
import BidList from './BidList';
import CreateBid from './CreateBid';

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showBidForm, setShowBidForm] = useState(false);

  useEffect(() => {
    if (id) {
      loadOrder();
    }
  }, [id]);

  const loadOrder = async () => {
    try {
      setLoading(true);
      const response = await api.get<{ order: Order }>(`/orders/${id}`);
      setOrder(response.order);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки заказа');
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

  if (error || !order) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-800">{error || 'Заказ не найден'}</p>
        <button
          onClick={() => navigate('/')}
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Вернуться назад
        </button>
      </div>
    );
  }

  const statusColors = {
    open: 'bg-green-100 text-green-800',
    in_progress: 'bg-blue-100 text-blue-800',
    completed: 'bg-gray-100 text-gray-800',
    cancelled: 'bg-red-100 text-red-800',
  };

  const statusLabels = {
    open: 'Открыт',
    in_progress: 'В работе',
    completed: 'Завершен',
    cancelled: 'Отменен',
  };

  return (
    <div className="max-w-4xl mx-auto">
      <button
        onClick={() => navigate('/')}
        className="mb-4 text-blue-600 hover:text-blue-800"
      >
        ← Назад к списку
      </button>

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <h1 className="text-3xl font-bold text-gray-900">{order.title}</h1>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[order.status]}`}>
            {statusLabels[order.status]}
          </span>
        </div>

        <div className="mb-6">
          <p className="text-gray-700 whitespace-pre-wrap">{order.description}</p>
        </div>

        <div className="flex items-center space-x-6 text-sm text-gray-600 border-t pt-4">
          {order.price && (
            <div>
              <span className="font-semibold text-gray-900 text-lg">{order.price} ₽</span>
            </div>
          )}
          {order.customer && (
            <div>
              <span className="text-gray-500">Заказчик: </span>
              <span className="font-medium">
                {order.customer.firstName} {order.customer.lastName || ''}
              </span>
            </div>
          )}
          <div>
            <span className="text-gray-500">Создан: </span>
            <span>{new Date(order.createdAt).toLocaleDateString('ru-RU')}</span>
          </div>
        </div>
      </div>

      {order.status === 'open' && (
        <div className="mb-6">
          {!showBidForm ? (
            <button
              onClick={() => setShowBidForm(true)}
              className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Откликнуться на заказ
            </button>
          ) : (
            <CreateBid
              orderId={order.id}
              onSuccess={() => {
                setShowBidForm(false);
                loadOrder();
              }}
              onCancel={() => setShowBidForm(false)}
            />
          )}
        </div>
      )}

      <div>
        <h2 className="text-2xl font-bold mb-4">Отклики ({order.bids?.length || 0})</h2>
        <BidList orderId={order.id} bids={order.bids || []} onUpdate={loadOrder} />
      </div>
    </div>
  );
}


