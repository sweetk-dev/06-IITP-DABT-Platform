import { ReactNode, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { EXTERNAL_LINKS, ROUTE_PATHS } from '../../routes';
import { SITE_NAME, useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useFocusMain } from '../../hooks/useRouteChange';
import { HeaderSearch } from '../ui/HeaderSearch';
import { Icon } from '../ui/Icon';

interface LayoutProps {
  children: ReactNode;
  /** 브라우저 탭 제목. 비우면 사이트 이름만 쓴다. */
  pageTitle?: string;
}

const NAV_ITEMS = [
  { label: '지원 정보', to: ROUTE_PATHS.SELF_CHECK_MORE, match: (path: string) => path === ROUTE_PATHS.SELF_CHECK_MORE },
  {
    label: '자립 진단',
    to: ROUTE_PATHS.SELF_CHECK_START,
    match: (path: string) => path.startsWith('/self-check') && path !== ROUTE_PATHS.SELF_CHECK_MORE
  },
  { label: '데이터', to: ROUTE_PATHS.DATA_LIST, match: (path: string) => path.startsWith('/data') },
  { label: '사이트 소개', to: ROUTE_PATHS.INFO, match: (path: string) => path === ROUTE_PATHS.INFO }
];

function MainNav({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation();
  return (
    <nav className="head-nav" aria-label="주요 메뉴">
      <ul>
        {NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <Link to={item.to} aria-current={item.match(pathname) ? 'page' : undefined} onClick={onNavigate}>{item.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SkipLink() {
  return (
    <a
      href="#main-content"
      className="skip-link"
      onClick={(e) => {
        e.preventDefault();
        document.getElementById('main-content')?.focus();
      }}
    >
      본문 바로가기
    </a>
  );
}

export function Layout({ children, pageTitle }: LayoutProps) {
  useDocumentTitle(pageTitle);
  useFocusMain();
  const location = useLocation();
  // 머리 아래로 펼치는 칸. 메뉴는 좁은 화면에서만 쓴다.
  const [panel, setPanel] = useState<'menu' | 'search' | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const searchButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setPanel(null), [location]);

  const toggle = (next: 'menu' | 'search') => setPanel((current) => (current === next ? null : next));

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Escape' || !panel) return;
    (panel === 'menu' ? menuButtonRef : searchButtonRef).current?.focus();
    setPanel(null);
  };

  return (
    <div className="site">
      <SkipLink />
      <header className="head" onKeyDown={handleKeyDown}>
        <div className="wrap head-in">
          <Link to={ROUTE_PATHS.HOME} className="head-name">{SITE_NAME}</Link>
          <MainNav />
          <div className="head-tools">
            <button
              ref={searchButtonRef}
              type="button"
              className="icon-btn head-search-btn"
              aria-label={panel === 'search' ? '데이터 검색 닫기' : '데이터 검색 열기'}
              aria-expanded={panel === 'search'}
              onClick={() => toggle('search')}
            >
              <Icon name={panel === 'search' ? 'close' : 'search'} />
            </button>
            <button
              ref={menuButtonRef}
              type="button"
              className="icon-btn head-menu-btn"
              aria-label={panel === 'menu' ? '메뉴 닫기' : '메뉴 열기'}
              aria-expanded={panel === 'menu'}
              onClick={() => toggle('menu')}
            >
              <Icon name={panel === 'menu' ? 'close' : 'menu'} />
            </button>
          </div>
        </div>
        {panel && (
          <div className="head-panel">
            <div className="wrap">
              {panel === 'menu' ? <MainNav onNavigate={() => setPanel(null)} /> : <HeaderSearch id="panel-search" autoFocus />}
            </div>
          </div>
        )}
      </header>

      <main id="main-content" className="site-main" tabIndex={-1}>{children}</main>

      <footer className="foot">
        <div className="wrap foot-in">
          <div>
            <p className="foot-name">{SITE_NAME}</p>
            <p>장애인 자립 지원 빅데이터 플랫폼</p>
          </div>
          <ul>
            {NAV_ITEMS.map((item) => <li key={item.to}><Link to={item.to}>{item.label}</Link></li>)}
            {EXTERNAL_LINKS.openApiCenter && (
              <li><a href={EXTERNAL_LINKS.openApiCenter} target="_blank" rel="noopener noreferrer">개발자센터 (새 창)</a></li>
            )}
            <li>© {new Date().getFullYear()} DABT</li>
          </ul>
        </div>
      </footer>
    </div>
  );
}
