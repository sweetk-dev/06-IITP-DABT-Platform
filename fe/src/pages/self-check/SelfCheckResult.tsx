import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import {
  DIS_LEVEL_CONSTANTS,
  SELF_CHECK_CONSTANTS,
  calculateAreaScore,
  getAreaName,
  identityFilterQuery,
  pickRecommendedPolicies,
  planRecommendations,
  type SelfCheckAreaType
} from '@iitp-dabt-platform/common';
import { useRecommendations } from '../../api/hooks';
import { Layout } from '../../components/layout/Layout';
import { PolicyList } from '../../components/self-check';
import { ErrorState } from '../../components/ui/ErrorState';
import { Loading } from '../../components/ui/Spinner';
import { ROUTE_PATHS, getSupportPath } from '../../routes';
import { publicAsset } from '../../utils/publicAsset';
import { selfCheckStorage } from '../../utils/selfCheckStorage';

const THRESHOLD = SELF_CHECK_CONSTANTS.DEFICIENCY_THRESHOLD;
const AREAS = SELF_CHECK_CONSTANTS.POLICY_PRIORITY_ORDER as readonly SelfCheckAreaType[];
const RECOMMENDATION_LIMIT = 3;

function readResult() {
  const responses = selfCheckStorage.readResponses();
  if (!responses) return null;
  const scores = Object.fromEntries(
    AREAS.map((area) => [area, Math.round(calculateAreaScore(responses, area))])
  ) as Record<SelfCheckAreaType, number>;
  return { scores, identity: selfCheckStorage.readIdentity() };
}

function getSummary(deficient: SelfCheckAreaType[]): string {
  if (deficient.length === 0) return `네 영역 모두 ${THRESHOLD}점 이상입니다. 필요한 지원 정보를 자유롭게 살펴보세요.`;
  if (deficient.length === AREAS.length) return `네 영역 모두 ${THRESHOLD}점보다 낮습니다. 점수가 낮은 영역부터 도움이 될 정보를 살펴보세요.`;
  return `${deficient.map((area) => getAreaName(area)).join(', ')}에서 도움이 될 정보를 먼저 살펴보세요.`;
}

export function SelfCheckResult() {
  const navigate = useNavigate();
  const [result] = useState(readResult);
  const isDisLevelUnknown = result?.identity?.disability_level === DIS_LEVEL_CONSTANTS.DIS_LEVEL.unknown.code;

  // 네 영역을 모두 받아 두고, 몇 건을 어떤 순서로 보일지는 common 의 추천 규칙이 정한다
  const recommendations = useRecommendations(
    result?.identity
      ? {
          themes: [...(isDisLevelUnknown ? ['basic'] : []), ...AREAS].join(','),
          limit: RECOMMENDATION_LIMIT,
          ...identityFilterQuery(result.identity)
        }
      : null
  );

  if (!result) return <Navigate to={ROUTE_PATHS.SELF_CHECK_START} replace />;

  const { scores } = result;
  // 낮은 점수부터 보인다. 점수가 같으면 원래 순서를 지킨다.
  const ordered = [...AREAS].sort((a, b) => scores[a] - scores[b]);
  const deficient = ordered.filter((area) => scores[area] < THRESHOLD);

  const candidates = recommendations.data ?? [];
  const policies = pickRecommendedPolicies(
    candidates.filter((policy) => policy.self_rlty_type !== 'basic'),
    planRecommendations(scores)
  );
  // 장애 정도를 모른다고 답하면 등록 안내를 추천과 따로 보인다
  const registrationLink = isDisLevelUnknown
    ? candidates.find((policy) => policy.self_rlty_type === 'basic' && policy.link)?.link
    : undefined;

  const restart = () => {
    selfCheckStorage.clear();
    navigate(ROUTE_PATHS.SELF_CHECK_START);
  };

  return (
    <Layout pageTitle="진단 결과">
      <div className="wrap">
        <div className="result-head">
          <div>
            <h1 className="title">진단 결과</h1>
            <p className="lead">{getSummary(deficient)}</p>
          </div>
          <img src={publicAsset('/walk-b-pair.png')} alt="" width={182} height={200} />
        </div>

        <section className="scores" aria-labelledby="scores-title">
          <h2 id="scores-title" className="sr-only">영역별 점수</h2>
          <div className="score-base" aria-hidden="true"><span>기준 {THRESHOLD}점</span></div>
          {ordered.map((area) => {
            const gap = THRESHOLD - scores[area];
            return (
              <div key={area} className="score">
                <h3>{getAreaName(area)}</h3>
                <div className="score-track" aria-hidden="true"><span style={{ width: `${scores[area]}%` }} /></div>
                <p className="score-num">
                  <b>{scores[area]}</b>점
                  <small>{gap > 0 ? `기준보다 ${gap}점 낮음` : gap < 0 ? `기준보다 ${-gap}점 높음` : '기준과 같음'}</small>
                </p>
              </div>
            );
          })}
          <p className="note result-note">
            이 결과는 스스로 확인하기 위한 참고 자료이며 의료·복지 판정이 아닙니다. 결과는 저장되지 않으니 필요하면 인쇄하거나 PDF로 저장해 주세요.
          </p>
          <div className="after">
            <button type="button" className="btn btn--small" onClick={() => window.print()}>인쇄하기</button>
          </div>
        </section>

        {isDisLevelUnknown && (
          <aside className="notice" aria-labelledby="registration-title">
            <h2 id="registration-title">장애 정도를 '모름'으로 답하셨습니다.</h2>
            <p>장애인으로 등록하거나 장애 정도 심사를 받으면 지원을 더 정확하게 안내받을 수 있습니다.</p>
            {registrationLink && (
              <a className="text-link" href={registrationLink} target="_blank" rel="noopener noreferrer">장애인 등록 안내 보기 (새 창)</a>
            )}
          </aside>
        )}

        <section className="block" aria-labelledby="recommend-title">
          <div className="block-head">
            <div>
              <h2 id="recommend-title" className="section-title">먼저 볼 지원 정보</h2>
              <p className="note">실제 자격은 신청 기관에서 확인해 주세요.</p>
            </div>
          </div>
          {recommendations.loading ? (
            <Loading />
          ) : recommendations.error ? (
            <ErrorState
              message="추천 정보를 불러오지 못했습니다."
              description="진단 결과는 그대로 볼 수 있습니다."
              onRetry={recommendations.refetch}
            />
          ) : policies.length > 0 ? (
            <PolicyList policies={policies} />
          ) : (
            <p className="state">
              {deficient.length === 0 ? '모든 영역이 기준 점수 이상이라 따로 추천할 정보가 없습니다.' : '조건에 맞는 추천을 찾지 못했습니다.'}
            </p>
          )}
          <div className="after">
            <Link className="btn btn--main" to={getSupportPath('policies', AREAS.filter((area) => scores[area] < THRESHOLD).join(','))}>지원 정보 더 보기</Link>
            <button type="button" className="btn" onClick={restart}>다시 진단하기</button>
          </div>
        </section>
      </div>
    </Layout>
  );
}
