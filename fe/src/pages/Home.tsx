import { Link, useNavigate } from 'react-router-dom';
import { DATA_TYPE_CONSTANTS, SELF_CHECK_CONSTANTS, THEME_CONSTANTS, type ThemeCode } from '@iitp-dabt-platform/common';
import { useLatestData, useThemeCounts, useTypeCounts } from '../api/hooks';
import { HomeFigure } from '../components/home/HomeFigure';
import { SlopeRoute } from '../components/home/SlopeRoute';
import { Layout } from '../components/layout/Layout';
import { ErrorState } from '../components/ui/ErrorState';
import { Icon } from '../components/ui/Icon';
import { SearchBox } from '../components/ui/SearchBox';
import { SuggestedWords } from '../components/ui/SuggestedWords';
import { Loading } from '../components/ui/Spinner';
import { EXTERNAL_LINKS, getDataDetailPath, getDataListPath, ROUTE_PATHS } from '../routes';
import { getSelfCheckMinutes } from '../utils/selfCheck';
import { publicAsset } from '../utils/publicAsset';

const LATEST_COUNT = 6;

/** 정책 상담 첫 화면에 있는 질문 예시와 같은 문장 */
const QUESTIONS = ['활동지원서비스는 누가 받을 수 있나요?', '장애인연금은 어떻게 신청하나요?', '보조기기 지원이 있나요?'];

const THEME_NOTES: Record<ThemeCode, string> = {
  phys: '건강, 보조기기, 등록 현황',
  emo: '여가, 스트레스, 만족도',
  econ: '고용, 구인구직, 직업교육',
  soc: '이동, 복지시설, 사회 참여'
};

export function Home() {
  const navigate = useNavigate();
  const themes = useThemeCounts();
  const types = useTypeCounts();
  const latest = useLatestData(LATEST_COUNT);

  const themeCounts = themes.data as Record<string, number> | null;
  const typeCounts = types.data as Record<string, number> | null;
  const total = themeCounts && THEME_CONSTANTS.ALL_CODES.reduce((sum, code) => sum + (themeCounts[code] ?? 0), 0);

  const more = [
    {
      to: ROUTE_PATHS.SELF_CHECK_START,
      name: '자립 진단',
      desc: `${SELF_CHECK_CONSTANTS.TOTAL_QUESTIONS.SELF_CHECK}문항에 답하면 네 영역의 자립 수준이 나옵니다. 약\u00a0${getSelfCheckMinutes()}분 걸립니다.`
    },
    { to: ROUTE_PATHS.SELF_CHECK_MORE, name: '지원 정보', desc: '지원 정책과 도와주는 기관, 전동보장구 충전기 위치를 찾습니다.' },
    { to: EXTERNAL_LINKS.employment, external: true, name: '일자리 찾기', desc: '장애인 채용 정보를 모은 구인구직 사이트로 갑니다.' }
  ].filter((item) => item.to);

  return (
    <Layout hideHeaderSearch>
      <section className="hero" aria-labelledby="home-title">
        <div className="wrap hero-in">
          <div className="hero-text">
            <h1 id="home-title">자립 데이터와<br />지원 제도 찾기</h1>
            <p className="lead">
              이동, 고용, 생활 통계{total ? ` ${total}건` : ''}을 살펴보고<br />내 상황에 맞는 지원 제도를 확인합니다.
            </p>
            <SearchBox id="home-search" className="hero-search" label="데이터 검색" onSearch={(q) => navigate(getDataListPath({ q }))} />
            <SuggestedWords />
          </div>
        </div>
        <img className="hero-art" src={publicAsset('/walk-a.png')} alt="" width={1087} height={574} />
      </section>

      <div className="wrap">
        <section className="home-section" aria-labelledby="home-todo">
          <h2 id="home-todo" className="sr-only">할 수 있는 일</h2>
          {(EXTERNAL_LINKS.routeGuide || EXTERNAL_LINKS.policyAssistant) && (
            <div className="lead-todo">
              {EXTERNAL_LINKS.routeGuide && (
                <a href={EXTERNAL_LINKS.routeGuide} target="_blank" rel="noopener noreferrer">
                  <strong>길 찾기<span className="sr-only"> (새 창)</span><Icon name="external" size={26} /></strong>
                  <span className="desc">경사와 계단을 확인하고 걷는 길을 안내받습니다. 지금은 안양에서 쓸 수 있습니다.</span>
                  <SlopeRoute />
                </a>
              )}
              {EXTERNAL_LINKS.policyAssistant && (
                <a href={EXTERNAL_LINKS.policyAssistant} target="_blank" rel="noopener noreferrer">
                  <strong>정책 묻기<span className="sr-only"> (새 창)</span><Icon name="external" size={26} /></strong>
                  <span className="desc">받을 수 있는 지원과 신청 방법을 말이나 글로 물어봅니다.</span>
                  <span className="asks">
                    <span className="sr-only">질문 예시: </span>
                    {QUESTIONS.map((question) => <span key={question}>{question}</span>)}
                  </span>
                </a>
              )}
            </div>
          )}
          <ul className="more-todo">
            {more.map((item) => {
              const body = (
                <>
                  <strong>{item.name}{item.external && <span className="sr-only"> (새 창)</span>}<Icon name={item.external ? 'external' : 'right'} size={20} /></strong>
                  <span className="desc">{item.desc}</span>
                </>
              );
              return (
                <li key={item.name}>
                  {item.external
                    ? <a href={item.to} target="_blank" rel="noopener noreferrer">{body}</a>
                    : <Link to={item.to!}>{body}</Link>}
                </li>
              );
            })}
          </ul>
        </section>

        <HomeFigure />

        <section className="home-section side" aria-labelledby="home-themes">
          <div className="side-head">
            <h2 id="home-themes" className="section-title">주제별 데이터</h2>
            {total ? <p className="note">전체 {total}건</p> : null}
          </div>
          <div>
            <ul className="rows">
              {THEME_CONSTANTS.ALL_CODES.map((code) => (
                <li key={code}>
                  <Link className="theme-row" to={getDataListPath({ themes: code })}>
                    <strong>{THEME_CONSTANTS.THEMES[code].name}</strong>
                    <span className="desc">{THEME_NOTES[code]}</span>
                    {themeCounts && <b>{themeCounts[code] ?? 0}<small>건</small></b>}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="type-line">
              {DATA_TYPE_CONSTANTS.ALL_CODES.map((code) => (
                <Link key={code} to={getDataListPath({ types: code })}>
                  {DATA_TYPE_CONSTANTS.DATA_TYPES[code].name}{typeCounts ? ` ${typeCounts[code] ?? 0}건` : ''}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {!(latest.data && latest.data.length === 0) && (
          <section className="home-section side" aria-labelledby="home-latest">
            <div className="side-head">
              <h2 id="home-latest" className="section-title">최근 바뀐 데이터</h2>
              <Link className="text-link" to={ROUTE_PATHS.DATA_LIST}>전체 데이터 보기</Link>
            </div>
            <div>
              {latest.loading && <Loading />}
              {latest.error && <ErrorState message="최근 데이터를 불러오지 못했습니다." onRetry={latest.refetch} />}
              {latest.data && (
                <ul className="rows">
                  {latest.data.map((item) => (
                    <li key={item.id}>
                      <Link className="recent-row" to={getDataDetailPath(item.id)}>
                        <strong>{item.title}</strong>
                        <span>{DATA_TYPE_CONSTANTS.DATA_TYPES[item.data_type]?.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}
      </div>
    </Layout>
  );
}
