import { useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  SELF_CHECK_MORE_CONSTANTS,
  type SelfCheckFacilityItem,
  type SelfCheckMoreMenuType,
  type SelfCheckProviderItem
} from '@iitp-dabt-platform/common';
import { useFacilities, useProviders } from '../../api/hooks';
import { Layout } from '../../components/layout/Layout';
import { PolicyFinder } from '../../components/self-check';
import { ErrorState } from '../../components/ui/ErrorState';
import { Icon } from '../../components/ui/Icon';
import { Pager } from '../../components/ui/Pager';
import { Loading } from '../../components/ui/Spinner';
import { getSupportPath } from '../../routes';

const PAGE_SIZE = 20;
const KIND_NAMES: Record<SelfCheckMoreMenuType, string> = { policies: '지원 제도', providers: '도와주는 기관', facilities: '전동보장구 충전기' };

const oneLine = (value?: string | null) => (value ?? '').replace(/\s+/g, ' ').trim();

/** 번호 뒤에 팩스 번호가 함께 적힌 자료가 있어 첫 번호만 전화에 쓴다 */
const firstPhone = (value?: string | null) => /\d{2,4}-\d{3,4}-\d{4}|\d{4}-\d{4}/.exec(value ?? '')?.[0];

function ProviderList({ items }: { items: SelfCheckProviderItem[] }) {
  return (
    <ul className="rows">
      {items.map((item) => {
        const phone = firstPhone(item.phone);
        return (
          <li key={item.provider_id} className="policy">
            <div>
              <h3>{oneLine(item.provider_name)}</h3>
              <p className="meta">
                {item.service_name && <span><b>서비스</b>{oneLine(item.service_name)}</span>}
                {item.address && <span><b>주소</b>{oneLine(item.address)}</span>}
              </p>
            </div>
            {phone && (
              <a className="btn btn--small num" href={`tel:${phone.replace(/-/g, '')}`} aria-label={`${oneLine(item.provider_name)}에 전화하기 ${phone}`}>
                <Icon name="phone" size={20} />{phone}
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function FacilityList({ items }: { items: SelfCheckFacilityItem[] }) {
  return (
    <ul className="rows">
      {items.map((item) => {
        const facts: Array<[string, string]> = [
          ['설치 위치', oneLine(item.install_spot)],
          ['주소', oneLine(item.address)],
          ['운영 시간', oneLine(item.opening_hours)],
          ['수량', item.quantity ? `${item.quantity}대` : ''],
          ['비고', oneLine(item.note)]
        ];
        return (
          <li key={item.facility_id} className="policy">
            <div>
              <h3>{oneLine(item.install_site) || oneLine(item.device)}</h3>
              <p className="meta">
                {facts.filter(([, value]) => value).map(([label, value]) => <span key={label}><b>{label}</b>{value}</span>)}
              </p>
            </div>
            {item.install_area && <span className="tag">{oneLine(item.install_area)}</span>}
          </li>
        );
      })}
    </ul>
  );
}

export function SelfCheckMore() {
  const [params, setParams] = useSearchParams();
  const headingRef = useRef<HTMLHeadingElement>(null);

  const menuParam = params.get('menu') as SelfCheckMoreMenuType | null;
  const menu = menuParam && SELF_CHECK_MORE_CONSTANTS.ALL_CODES.includes(menuParam) ? menuParam : 'policies';
  const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1);

  const paging = { page, pageSize: PAGE_SIZE };
  const providers = useProviders(menu === 'providers' ? paging : null);
  const facilities = useFacilities(menu === 'facilities' ? paging : null);
  const current = menu === 'providers' ? providers : facilities;

  const movePage = (next: number) => {
    const search = new URLSearchParams(params);
    search.set('page', String(next));
    setParams(search);
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView();
  };

  return (
    <Layout pageTitle={`지원 정보: ${KIND_NAMES[menu]}`}>
      <div className="wrap support-head">
        <h1>지원 정보</h1>
        <nav className="kinds" aria-label="지원 정보 종류">
          {SELF_CHECK_MORE_CONSTANTS.ALL_CODES.map((code) => (
            <Link key={code} to={getSupportPath(code)} aria-current={menu === code ? 'page' : undefined}>{KIND_NAMES[code]}</Link>
          ))}
        </nav>
      </div>

      {menu === 'policies' ? <PolicyFinder /> : (
        <div className="wrap">
          <h2 className="count" ref={headingRef} tabIndex={-1}>
            <span role="status">{current.data ? <><b>{current.data.total}</b>곳이 안양에 있습니다</> : KIND_NAMES[menu]}</span>
          </h2>
          {current.error ? (
            <ErrorState message="지원 정보를 불러오지 못했습니다." onRetry={current.refetch} />
          ) : !current.data ? (
            <Loading />
          ) : (
            <div className={current.loading ? 'is-busy' : undefined}>
              {menu === 'providers' && providers.data && <ProviderList items={providers.data.items} />}
              {menu === 'facilities' && facilities.data && <FacilityList items={facilities.data.items} />}
            </div>
          )}
          {current.data && <Pager page={page} totalPages={current.data.totalPages} onChange={movePage} />}
        </div>
      )}
    </Layout>
  );
}
