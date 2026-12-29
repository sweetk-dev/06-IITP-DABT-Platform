import { Link, useNavigate } from 'react-router-dom';
import { SELF_CHECK_CONSTANTS, THEME_CONSTANTS, type ThemeCode } from '@iitp-dabt-platform/common';
import { ALL_POLICIES, useDataSearch, useFacilities, usePolicies, useProviders, useThemeCounts } from '../api/hooks';
import { AskBox } from '../components/home/AskBox';
import { HomeFigure } from '../components/home/HomeFigure';
import { Layout } from '../components/layout/Layout';
import { Closeup } from '../components/ui/Closeup';
import { ErrorState } from '../components/ui/ErrorState';
import { Icon } from '../components/ui/Icon';
import { SearchBox } from '../components/ui/SearchBox';
import { Loading } from '../components/ui/Spinner';
import { EXTERNAL_LINKS, OPEN_SERVICE_NOTICE, getDataDetailPath, getDataListPath, getSupportGroupPath, getSupportPath, getVoiceUrl, ROUTE_PATHS } from '../routes';
import { formatDisplayDate } from '../utils/format';
import { groupPolicies, SUPPORT_GROUPS } from '../utils/policy';
import { publicAsset } from '../utils/publicAsset';
import { getSelfCheckMinutes } from '../utils/selfCheck';

const LATEST = { sort: 'recent', page: 0, pageSize: 3 } as const;
/** 건수만 필요할 때 */
const COUNT_ONLY = { page: 0, pageSize: 1 };

const THEME_NOTES: Record<ThemeCode, string> = {
  phys: '건강, 보조기기, 등록 현황',
  emo: '여가, 스트레스, 만족도',
  econ: '고용, 구인구직, 직업교육',
  soc: '이동, 복지시설, 사회 참여'
};

export function Home() {
  const navigate = useNavigate();
  const policies = usePolicies(ALL_POLICIES);
  const providers = useProviders(COUNT_ONLY);
  const facilities = useFacilities(COUNT_ONLY);
  const themes = useThemeCounts();
  const latest = useDataSearch(LATEST);

  const themeCounts = themes.data as Record<string, number> | null;
  const total = themeCounts && THEME_CONSTANTS.ALL_CODES.reduce((sum, code) => sum + (themeCounts[code] ?? 0), 0);
  const groups = groupPolicies(policies.data?.items ?? []);

  return (
    <Layout>
      <section className="hero" aria-labelledby="home-title">
        <div className="wrap">
          <h1 id="home-title">어떤 지원이 <span className="keep">필요하세요?</span></h1>
          {EXTERNAL_LINKS.policyAssistant && <AskBox />}
          <ul className="hero-groups" aria-label="지원 정보 묶음">
            {SUPPORT_GROUPS.map(({ code, name }) => (
              <li key={code}><Link to={getSupportGroupPath(code)}>{name}{policies.data && <> <b>{groups.find((group) => group.code === code)?.policies.length ?? 0}</b></>}</Link></li>
            ))}
            <li className="hero-all"><Link to={ROUTE_PATHS.SELF_CHECK_MORE}>지원{policies.data ? ` ${policies.data.total}건` : ' 정보'} 모두 보기</Link></li>
          </ul>
        </div>
        <div className="walkers" aria-hidden="true">
          <img className="walkers-b" src={publicAsset('/walk-b.png')} alt="" width={904} height={574} />
          <img src={publicAsset('/walk-a.png')} alt="" width={1087} height={574} />
        </div>
      </section>

      {EXTERNAL_LINKS.routeGuide && (
        <section className="door door--route" aria-labelledby="home-route">
          <Closeup name="walk-a" view="0 330 340 244" align="xMinYMax" />
          <div className="wrap">
            <h2 id="home-route">계단 없는<br />길 찾기</h2>
            <p>경사와 계단을 미리 보고 출발합니다. <span className="keep">지금은 안양에서 쓸 수 있습니다.</span></p>
            <a className="btn btn--main" href={EXTERNAL_LINKS.routeGuide} target="_blank" rel="noopener noreferrer">
              길 찾기 열기<span className="sr-only"> (새 창)</span>
            </a>
            <p className="door-note">{OPEN_SERVICE_NOTICE.route}</p>
          </div>
        </section>
      )}

      <div className="doors">
        {EXTERNAL_LINKS.policyAssistant && (
          <section className="door door--voice" aria-labelledby="home-voice">
            <Closeup name="walk-b-pair" view="124 -4 156 98" />
            <div className="door-text">
              <h2 id="home-voice">말로 물어보기</h2>
              <p>통화하듯 말하면 바로 답합니다.</p>
              <a className="btn btn--yellow" href={getVoiceUrl()} target="_blank" rel="noopener noreferrer">
                상담 시작<span className="sr-only"> (새 창)</span>
              </a>
              <p className="door-note">{OPEN_SERVICE_NOTICE.voice}</p>
            </div>
          </section>
        )}
        <section className="door door--check" aria-labelledby="home-check">
          <Closeup name="walk-b-walker" view="16 107 189 214" align="xMaxYMax" />
          <div className="door-text">
            <h2 id="home-check">무엇부터 챙길지 <span className="keep">{getSelfCheckMinutes()}분이면 압니다</span></h2>
            <p>{SELF_CHECK_CONSTANTS.TOTAL_QUESTIONS.SELF_CHECK}문항에 답하면 맞는 지원을 보여 드립니다.</p>
            <Link className="btn btn--main" to={ROUTE_PATHS.SELF_CHECK_START}>자립 진단 시작</Link>
          </div>
        </section>
      </div>

      <ul className="places">
        <li><Link to={getSupportPath('providers')}>
          <b>{providers.data?.total}</b>
          <span><strong>도와주는 기관</strong>안양 지역 서비스 제공 기관</span>
        </Link></li>
        <li><Link to={getSupportPath('facilities')}>
          <b>{facilities.data?.total}</b>
          <span><strong>전동보장구 충전기</strong>안양 지역 설치 장소와 시간</span>
        </Link></li>
        {EXTERNAL_LINKS.employment && (
          <li><a href={EXTERNAL_LINKS.employment} target="_blank" rel="noopener noreferrer">
            <Icon name="external" size={60} />
            <span><strong>일자리 찾기<span className="sr-only"> (새 창)</span></strong>장애인 구인구직 사이트로 이동</span>
          </a></li>
        )}
      </ul>

      <HomeFigure />

      <section aria-labelledby="home-data">
        <div className="wrap data-door">
          <h2 id="home-data" className="big-title">데이터{total ? ` ${total}건` : ''}</h2>
          <SearchBox id="home-search" label="데이터 검색" hideLabel onSearch={(q) => navigate(getDataListPath({ q }))} />
        </div>
        <ul className="wrap themes">
          {THEME_CONSTANTS.ALL_CODES.map((code) => (
            <li key={code}>
              <Link to={getDataListPath({ themes: code })}>
                {themeCounts && <b>{themeCounts[code] ?? 0}<span className="sr-only">건</span></b>}
                <span><strong>{THEME_CONSTANTS.THEMES[code].name}</strong>{THEME_NOTES[code]}</span>
              </Link>
            </li>
          ))}
        </ul>
        {latest.data?.items.length !== 0 && (
          <div className="wrap fresh">
            <h3>새로 바뀐 자료</h3>
            {latest.loading && !latest.data && <Loading />}
            {latest.error && <ErrorState message="최근 데이터를 불러오지 못했습니다." onRetry={latest.refetch} />}
            {latest.data && (
              <ul>
                {latest.data.items.map((item) => (
                  <li key={item.id}>
                    <Link to={getDataDetailPath(item.id)}>{item.title}</Link>
                    <span>{item.src_org_name}, {formatDisplayDate(item.src_latest_chn_dt)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    </Layout>
  );
}
