import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './pages/App';
import '@fontsource/black-han-sans';
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';
import './styles/hub.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* 하위 경로 배포(예: /iitp/platform/)에서는 Vite base 를 라우터 기준 경로로 쓴다 */}
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
