import { ReactNode, useEffect, useRef } from 'react';
import { Link, useNavigate, useNavigationType } from 'react-router-dom';
import { ALL_POLICIES, useFacilities, usePolicies, useProviders } from '../../api/hooks';
import { getSupportGroupPath, getSupportPath } from '../../routes';
import { groupPolicies, SUPPORT_GROUPS } from '../../utils/policy';
import { Closeup } from '../ui/Closeup';
import { Icon } from '../ui/Icon';

const COUNT_ONLY = { page: 1, pageSize: 1 };

/** 묶음마다 머리에 크게 보이는 그림 */
const ART: Record<string, Parameters<typeof Closeup>[0]> = {
  policies: { name: 'walk-a', view: '640 96 240 150', align: 'xMidYMid' },
  money: { name: 'walk-b-pair', view: '-20 180 180 112', align: 'xMidYMid' },
  discount: { name: 'walk-a', view: '870 180 200 122', align: 'xMidYMid' },
  care: { name: 'walk-b-walker', view: '10 180 230 144', align: 'xMidYMid' },
  work: { name: 'walk-a', view: '890 -8 190 119', align: 'xMidYMid' },
  tax: { name: 'walk-a', view: '390 -4 190 119', align: 'xMidYMid' },
  move: { name: 'walk-a', view: '-10 330 300 170', align: 'xMidYMid' },
  rights: { name: 'walk-b-pair', view: '120 -8 320 170', align: 'xMidYMid' },
  etc: { name: 'walk-b-walker', view: '110 8 190 119', align: 'xMidYMid' },
  providers: { name: 'walk-b-pair', view: '180 130 200 125', align: 'xMidYMid' },
  facilities: { name: 'walk-a', view: '740 330 300 187', align: 'xMidYMid' }
};

interface NavItem {
  code: string;
  name: string;
  to: string;
  count?: number;
}

interface SupportLayoutProps {
  /** 지금 보는 묶음이나 종류 */
  current: string;
  title: string;
  desc: string;
  children: ReactNode;
}

/** 지원 정보 화면의 머리와 묶음 고르기 */
export function SupportLayout({ current, title, desc, children }: SupportLayoutProps) {
  const navigate = useNavigate();
  const isPop = useNavigationType() === 'POP';
  const titleRef = useRef<HTMLHeadingElement>(null);
  const shown = useRef(current);
  const policies = usePolicies(ALL_POLICIES);
  const providers = useProviders(COUNT_ONLY);
  const facilities = useFacilities(COUNT_ONLY);

  const groups = policies.data && groupPolicies(policies.data.items);

  // 묶음만 바뀌면 주소의 경로가 같아 화면이 그대로 남으므로 여기서 새 제목으로 올린다
  useEffect(() => {
    if (shown.current === current) return;
    shown.current = current;
    if (isPop) return;
    window.scrollTo(0, 0);
    if (document.activeElement?.tagName !== 'SELECT') titleRef.current?.focus({ preventScroll: true });
  }, [current, isPop]);

  const kinds: NavItem[] = [
    { code: 'policies', name: '지원 전체', to: getSupportPath(), count: policies.data?.total },
    ...SUPPORT_GROUPS.map(({ code, name }) => ({ code, name, to: getSupportGroupPath(code), count: groups?.find((group) => group.code === code)?.policies.length }))
  ];
  const places: NavItem[] = [
    { code: 'providers', name: '도와주는 기관', to: getSupportPath('providers'), count: providers.data?.total },
    { code: 'facilities', name: '전동보장구 충전기', to: getSupportPath('facilities'), count: facilities.data?.total }
  ];
  const all = [...kinds, ...places];

  return (
    <>
      <div className="support-band">
        <div className="wrap">
          <h1 ref={titleRef} tabIndex={-1}>{title}</h1>
          <p>{desc}</p>
        </div>
        <div className="support-art"><Closeup {...ART[current]} /></div>
      </div>
      <div className="wrap support">
        <nav className="support-nav" aria-label="지원 정보 종류">
          {[kinds, places].map((items) => (
            <ul key={items[0].code}>
              {items.map((item) => (
                <li key={item.code}>
                  <Link to={item.to} aria-current={item.code === current ? 'page' : undefined}>{item.name}<span className="num">{item.count}</span></Link>
                </li>
              ))}
            </ul>
          ))}
        </nav>
        {/* 좁은 화면에서는 목록 대신 고르는 칸 하나로 줄인다 */}
        <div className="pick support-pick">
          <span aria-hidden="true">{all.find((item) => item.code === current)?.name ?? title}</span>
          <Icon name="chevron" size={24} />
          <select aria-label="지원 정보 종류" value={current} onChange={(e) => navigate(all.find((item) => item.code === e.target.value)?.to ?? getSupportPath())}>
            {all.map((item) => <option key={item.code} value={item.code}>{item.name}{item.count === undefined ? '' : ` (${item.count})`}</option>)}
          </select>
        </div>
        <div className="support-main">{children}</div>
      </div>
    </>
  );
}
