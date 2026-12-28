import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Loading } from '../components/ui/Spinner';
import { ErrorAlert } from '../components/ui/ErrorAlert';
import { useRouteChange } from '../hooks/useRouteChange';
import { useErrorHandler } from '../hooks/useErrorHandler';
import { ROUTE_PATHS } from '../routes';

const Home = lazy(() => import('./Home').then((m) => ({ default: m.Home })));
const DataList = lazy(() => import('./DataList').then((m) => ({ default: m.DataList })));
const DataDetail = lazy(() => import('./DataDetail').then((m) => ({ default: m.DataDetail })));
const Info = lazy(() => import('./Info').then((m) => ({ default: m.Info })));
const SelfCheckStart = lazy(() => import('./self-check/SelfCheckStart').then((m) => ({ default: m.SelfCheckStart })));
const SelfCheckIdentity = lazy(() => import('./self-check/SelfCheckIdentity').then((m) => ({ default: m.SelfCheckIdentity })));
const SelfCheckQuestions = lazy(() => import('./self-check/SelfCheckQuestions').then((m) => ({ default: m.SelfCheckQuestions })));
const SelfCheckResult = lazy(() => import('./self-check/SelfCheckResult').then((m) => ({ default: m.SelfCheckResult })));
const SelfCheckMore = lazy(() => import('./self-check/SelfCheckMore').then((m) => ({ default: m.SelfCheckMore })));

/** 검색 결과 화면은 데이터 찾기 화면으로 합쳤다. 이전 주소로 들어와도 조건을 그대로 옮긴다. */
function LegacySearchRedirect() {
  const { search } = useLocation();
  return <Navigate to={`${ROUTE_PATHS.DATA_LIST}${search}`} replace />;
}

export function App() {
  useRouteChange();
  const { error, clearError } = useErrorHandler();

  // 화면에서 이미 안내한 API 오류는 콘솔에 다시 남기지 않는다
  useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (event.reason?.isHandled) event.preventDefault();
    };
    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    return () => window.removeEventListener('unhandledrejection', handleUnhandledRejection);
  }, []);

  return (
    <>
      <Suspense fallback={<div className="wrap"><Loading /></div>}>
        <Routes>
          <Route path={ROUTE_PATHS.HOME} element={<Home />} />
          <Route path={ROUTE_PATHS.DATA_LIST} element={<DataList />} />
          <Route path={ROUTE_PATHS.DATA_SEARCH} element={<LegacySearchRedirect />} />
          <Route path={ROUTE_PATHS.DATA_DETAIL} element={<DataDetail />} />
          <Route path={ROUTE_PATHS.INFO} element={<Info />} />
          <Route path={ROUTE_PATHS.SELF_CHECK_START} element={<SelfCheckStart />} />
          <Route path={ROUTE_PATHS.SELF_CHECK_IDENTITY} element={<SelfCheckIdentity />} />
          <Route path={ROUTE_PATHS.SELF_CHECK_QUESTIONS} element={<SelfCheckQuestions />} />
          <Route path={ROUTE_PATHS.SELF_CHECK_RESULT} element={<SelfCheckResult />} />
          <Route path={ROUTE_PATHS.SELF_CHECK_MORE} element={<SelfCheckMore />} />
          <Route path="*" element={<Navigate to={ROUTE_PATHS.HOME} replace />} />
        </Routes>
      </Suspense>
      <ErrorAlert error={error} onClose={clearError} />
    </>
  );
}
