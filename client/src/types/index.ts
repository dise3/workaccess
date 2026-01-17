export interface User {
  id: number;
  telegramId: bigint | string;
  username: string | null;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  email: string | null;
  phoneVerified: boolean;
  emailVerified: boolean;
  role: string;
  createdAt: string;
}

export interface Order {
  id: number;
  title: string;
  description: string;
  price: number | null;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  customerId: number;
  createdAt: string;
  customer?: {
    id: number;
    username: string | null;
    firstName: string | null;
    lastName: string | null;
  };
  bids?: Bid[];
}

export interface Bid {
  id: number;
  orderId: number;
  freelancerId: number;
  price: number | null;
  message: string | null;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
  freelancer?: {
    id: number;
    username: string | null;
    firstName: string | null;
    lastName: string | null;
  };
  order?: {
    id: number;
    title: string;
  };
}


