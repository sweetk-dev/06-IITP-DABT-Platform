import { ReactNode, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTE_PATHS } from '../../routes';
import { SITE_NAME, useDocumentTitle } from '../../hooks/useDocumentTitle';
import { useFocusMain } from '../../hooks/useRouteChange';
import { SkipLink } from '../layout/Layout';
import { Modal } from '../ui/Modal';

/** 문항에 집중하도록 메뉴와 바닥글을 뺀 틀 */
export function SelfCheckLayout({ pageTitle, children }: { pageTitle: string; children: ReactNode }) {
  useDocumentTitle(pageTitle);
  useFocusMain();
  const navigate = useNavigate();
  const [isExitOpen, setIsExitOpen] = useState(false);

  return (
    <div className="site">
      <SkipLink />
      <header className="check-head">
        <div className="wrap check-head-in">
          <Link
            to={ROUTE_PATHS.HOME}
            className="head-name"
            onClick={(e) => {
              e.preventDefault();
              setIsExitOpen(true);
            }}
          >
            {SITE_NAME}
          </Link>
          <button type="button" className="text-link" onClick={() => setIsExitOpen(true)}>그만두기</button>
        </div>
      </header>
      <main id="main-content" className="check" tabIndex={-1}>{children}</main>
      <Modal
        isOpen={isExitOpen}
        onClose={() => setIsExitOpen(false)}
        title="진단을 멈출까요?"
        description="이 탭을 닫기 전까지는 답한 곳부터 이어서 할 수 있습니다."
        primaryButtonText="계속하기"
        onPrimaryClick={() => setIsExitOpen(false)}
        secondaryButtonText="그만두기"
        onSecondaryClick={() => navigate(ROUTE_PATHS.HOME)}
      />
    </div>
  );
}
