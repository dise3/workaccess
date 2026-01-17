import { useState } from 'react';
import { api } from '../config/api';
import type { Bid } from '../types';

interface BidCardProps {
  bid: Bid;
  orderId: number;
  onUpdate?: () => void;
}

export default function BidCard({ bid, onUpdate }: BidCardProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAccept = async () => {
    if (!confirm('Принять этот отклик?')) return;

    try {
      setLoading(true);
      setError(null);
      await api.put(`/bids/${bid.id}/accept`);
      onUpdate?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка при принятии отклика');
    } finally {
      setLoading(false);
    }
  };

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800',
    accepted: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
  };

  const statusLabels = {
    pending: 'Ожидает',
    accepted: 'Принят',
    rejected: 'Отклонен',
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}

      <div className="flex justify-between items-start mb-4">
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <span className="font-semibold text-gray-900">
              {bid.freelancer?.firstName} {bid.freelancer?.lastName || ''}
            </span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[bid.status]}`}>
              {statusLabels[bid.status]}
            </span>
          </div>
          {bid.price && (
            <p className="text-lg font-bold text-gray-900">{bid.price} ₽</p>
          )}
        </div>
      </div>

      {bid.message && (
        <p className="text-gray-600 mb-4 whitespace-pre-wrap">{bid.message}</p>
      )}

      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-500">
          {new Date(bid.createdAt).toLocaleDateString('ru-RU')}
        </span>
        {bid.status === 'pending' && (
          <button
            onClick={handleAccept}
            disabled={loading}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Принятие...' : 'Принять отклик'}
          </button>
        )}
      </div>
    </div>
  );
}


