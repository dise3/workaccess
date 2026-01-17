import type { Order } from '../types';
import { Link } from 'react-router-dom';

interface OrderCardProps {
  order: Order;
  onUpdate?: () => void;
}

export default function OrderCard({ order }: OrderCardProps) {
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
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-xl font-semibold text-gray-900">{order.title}</h3>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[order.status]}`}>
          {statusLabels[order.status]}
        </span>
      </div>
      
      <p className="text-gray-600 mb-4 line-clamp-3">{order.description}</p>
      
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-4 text-sm text-gray-500">
          {order.price && (
            <span className="font-semibold text-gray-900">{order.price} ₽</span>
          )}
          {order.bids && (
            <span>{order.bids.length} откликов</span>
          )}
        </div>
        
        <Link
          to={`/orders/${order.id}`}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Подробнее
        </Link>
      </div>
    </div>
  );
}


