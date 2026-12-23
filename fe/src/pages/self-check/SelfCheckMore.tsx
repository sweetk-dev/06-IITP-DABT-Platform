import { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  SELF_CHECK_MORE_CONSTANTS,
  THEME_CONSTANTS,
  identityFilterQuery,
  type SelfCheckFacilityItem,
  type SelfCheckMoreMenuType,
  type SelfCheckProviderItem,
  type ThemeCode
} from '@iitp-dabt-platform/common';
import { useFacilities, usePolicies, useProviders } from '../../api/hooks';
import { Layout } from '../../components/layout/Layout';
import { PolicyList } from '../../components/self-check';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Pager } from '../../components/ui/Pager';
import { Loading } from '../../components/ui/Spinner';
import { getSupportPath } from '../../routes';
import { selfCheckStorage } from '../../utils/selfCheckStorage';

const PAGE_SIZE = 20;
const KIND_NAMES: Record<SelfCheckMoreMenuType, string> = { policies: '정책', providers: '기관', facilities: '충전기' };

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
              <h2>{oneLine(item.provider_name)}</h2>
              <p className="meta">
                {item.service_name && <span><b>서비스</b>{oneLine(item.service_name)}</span>}
                {item.address && <span><b>주소</b>{oneLine(item.address)}</span>}
              </p>
            </div>
            {phone && (
              <a className="btn btn--small num" href={`tel:${phone.replace(/-/g, '')}`} aria-label={`${oneLine(item.provider_name)}에 전화하기 ${phone}`}>
                {phone}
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
              <h2>{oneLine(item.install_site) || oneLine(item.device)}</h2>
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
  // 진단을 마친 탭이면 본인 확인 답으로 대상이 아닌 정책을 거른다
  const [identityFilter, setIdentityFilter] = useState(() => identityFilterQuery(selfCheckStorage.readIdentity()));
  const isFilteredByIdentity = Object.keys(identityFilter).length > 0;

  const menuParam = params.get('menu') as SelfCheckMoreMenuType | null;
  const menu = menuParam && SELF_CHECK_MORE_CONSTANTS.ALL_CODES.includes(menuParam) ? menuParam : 'policies';
  const themes = THEME_CONSTANTS.ALL_CODES.filter((code) => (params.get('themes') ?? '').split(',').includes(code));
  const themesText = themes.join(',');
  const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1);

  const paging = { page, pageSize: PAGE_SIZE };
  const policies = usePolicies(menu === 'policies' ? { ...paging, ...identityFilter, themes: themesText || undefined } : null);
  const providers = useProviders(menu === 'providers' ? paging : null);
  const facilities = useFacilities(menu === 'facilities' ? paging : null);
  const current = { policies, providers, facilities }[menu];

  const movePage = (next: number) => {
    const search = new URLSearchParams(params);
    search.set('page', String(next));
    setParams(search);
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView();
  };

  return (
    <Layout pageTitle={`지원 정보: ${KIND_NAMES[menu]}`}>
      <div className="wrap">
        <div className="page-head">
          <h1 className="title">지원 정보</h1>
          <p className="lead">지원 정책, 도와주는 기관, 전동보장구 충전기 위치를 찾습니다. 기관과 충전기는 안양 지역 자료입니다.</p>
        </div>

        <nav className="kinds" aria-label="지원 정보 종류">
          {SELF_CHECK_MORE_CONSTANTS.ALL_CODES.map((code) => (
            <Link key={code} to={getSupportPath(code, themesText)} aria-current={menu === code ? 'page' : undefined}>{KIND_NAMES[code]}</Link>
          ))}
        </nav>

        <div className="list-bar support-bar">
          <h2 ref={headingRef} tabIndex={-1}>
            <span role="status">{current.data ? `${KIND_NAMES[menu]} ${current.data.total}건` : KIND_NAMES[menu]}</span>
          </h2>
          {menu === 'policies' && <p className="note">신청 방법은 주민센터나 담당 기관에 문의해 주세요.</p>}
        </div>

        {menu === 'policies' && themes.length > 0 && (
          <div className="chosen">
            <p className="note">진단 결과에서 고른 영역: {themes.map((code: ThemeCode) => THEME_CONSTANTS.THEMES[code].name).join(', ')}</p>
            <Link className="text-link" to={getSupportPath('policies')}>모든 영역 보기</Link>
          </div>
        )}

        {menu === 'policies' && isFilteredByIdentity && (
          <div className="chosen">
            <p className="note">본인 확인에서 답한 조건에 맞는 정책만 보입니다.</p>
            <button type="button" className="text-link" onClick={() => setIdentityFilter({})}>모든 정책 보기</button>
          </div>
        )}

        {current.error ? (
          <ErrorState message="지원 정보를 불러오지 못했습니다." onRetry={current.refetch} />
        ) : !current.data ? (
          <Loading />
        ) : current.data.items.length === 0 ? (
          <EmptyState title="고른 영역에 맞는 정보가 없습니다.">
            <Link className="btn btn--small" to={getSupportPath(menu)}>모든 영역 보기</Link>
          </EmptyState>
        ) : (
          <div className={current.loading ? 'is-busy' : undefined}>
            {menu === 'policies' && policies.data && <PolicyList policies={policies.data.items} headingLevel="h2" />}
            {menu === 'providers' && providers.data && <ProviderList items={providers.data.items} />}
            {menu === 'facilities' && facilities.data && <FacilityList items={facilities.data.items} />}
          </div>
        )}

        {current.data && <Pager page={page} totalPages={current.data.totalPages} onChange={movePage} />}
      </div>
    </Layout>
  );
}
