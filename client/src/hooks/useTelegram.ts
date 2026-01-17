import { useEffect, useState } from 'react';
import WebApp from '@twa-dev/sdk';

export const useTelegram = () => {
  const [webApp, setWebApp] = useState<typeof WebApp | null>(null);

  useEffect(() => {
    if (window.Telegram?.WebApp) {
    WebApp.ready();
    WebApp.expand();
    setWebApp(WebApp);
    }
  }, []);

  return webApp;
};