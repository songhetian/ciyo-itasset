import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ConfigProvider } from '@arco-design/web-react';
import zhCN from '@arco-design/web-react/es/locale/zh-CN';
import enUS from '@arco-design/web-react/es/locale/en-US';
import { useStore } from './store';
import { Router } from './router';
import { queryClient } from './lib/queryClient';
import changeTheme from './utils/changeTheme';
import { useEffect } from 'react';

function App() {
  const { theme, lang } = useStore();

  useEffect(() => {
    changeTheme(theme);
  }, [theme]);

  const locale = lang === 'zh-CN' ? zhCN : enUS;

  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider locale={locale}>
        <Router />
      </ConfigProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
