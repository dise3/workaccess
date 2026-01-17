import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { useTelegram } from './hooks/useTelegram';
import OrderList from './components/OrderList';
import CreateOrder from './components/CreateOrder';
import OrderDetail from './components/OrderDetail';

function App() {
  const tg = useTelegram();

  return (
    <BrowserRouter>
    <div className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex justify-between items-center">
              <Link to="/" className="text-2xl font-bold text-gray-900">
          Фриланс Биржа
              </Link>
              <div className="flex items-center space-x-4">
        {tg && (
                  <span className="text-sm text-gray-600">
                    {tg.initDataUnsafe.user?.first_name}
                  </span>
                )}
                {!tg && (
                  <span className="text-xs text-gray-400">
                    (Режим разработки)
                  </span>
                )}
                <Link
                  to="/create"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Создать заказ
                </Link>
              </div>
            </div>
          </div>
        </nav>

        <div className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<OrderList />} />
            <Route path="/create" element={<CreateOrder />} />
            <Route path="/orders/:id" element={<OrderDetail />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;