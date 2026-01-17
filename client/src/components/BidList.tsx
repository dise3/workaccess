import type { Bid } from '../types';
import BidCard from './BidCard';

interface BidListProps {
  orderId: number;
  bids: Bid[];
  onUpdate?: () => void;
}

export default function BidList({ orderId, bids, onUpdate }: BidListProps) {
  if (bids.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 bg-white rounded-lg shadow-md">
        Откликов пока нет
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {bids.map((bid) => (
        <BidCard key={bid.id} bid={bid} orderId={orderId} onUpdate={onUpdate} />
      ))}
    </div>
  );
}


