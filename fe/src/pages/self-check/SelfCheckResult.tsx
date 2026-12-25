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
import { Icon } from '../../components/ui/Icon';
import { Loading } from '../../components/ui/Spinner';
import { EXTERNAL_LINKS, ROUTE_PATHS, getSupportPath, getVoiceUrl } from '../../routes';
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

function describeGap(score: number): string {
  const gap = score - THRESHOLD;
  return gap === 0 ? `기준 ${THRESHOLD}점과 같습니다` : `기준 ${THRESHOLD}점보다 ${Math.abs(gap)}점 ${gap < 0 ? '낮습니다' : '높습니다'}`;
}

/** 점수만큼 채운 띠. 세로 선이 기준 점수이다. */
function Rail({ score }: { score: number }) {
  return (
    <div className="rail" aria-hidden="true">
      <span style={{ width: `${score}%` }} />
      <i style={{ left: `${THRESHOLD}%` }} />
    </div>
  );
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

  const [lowest, ...others] = ordered;

  return (
    <Layout pageTitle="진단 결과">
      <div className="result">
        <section className="result-low" aria-labelledby="result-title">
          <h1 id="result-title">{deficient.length > 0 ? <>{getAreaName(lowest)}부터<br />챙겨 보세요</> : <>네 영역 모두<br />기준을 넘었습니다</>}</h1>
          <p className="result-score">{scores[lowest]}<small>점</small></p>
          <Rail score={scores[lowest]} />
          <p>{deficient.length === 0 && `가장 낮은 ${getAreaName(lowest)}도 `}{describeGap(scores[lowest])}</p>
          <img src={publicAsset('/walk-b-walker.png')} alt="" width={378} height={574} />
        </section>

        <section className="result-next" aria-labelledby="recommend-title">
          <h2 id="recommend-title">먼저 볼 지원</h2>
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
            <Link className="btn btn--main" to={getSupportPath('policies', AREAS.filter((area) => scores[area] < THRESHOLD).join(','))}>지원 정보 더 보기<Icon name="right" size={22} /></Link>
            {EXTERNAL_LINKS.policyAssistant && (
              <a className="btn" href={getVoiceUrl()} target="_blank" rel="noopener noreferrer">말로 물어보기<span className="sr-only"> (새 창)</span><Icon name="mic" size={22} /></a>
            )}
          </div>
        </section>
      </div>

      <section className="result-rest" aria-label="다른 영역 점수">
        {others.map((area) => (
          <div key={area} className={`theme--${area}`}>
            <h2>{getAreaName(area)}</h2>
            <p className="result-num">{scores[area]}<span className="sr-only">점</span></p>
            <Rail score={scores[area]} />
            <p>{describeGap(scores[area])}</p>
          </div>
        ))}
      </section>

      <div className="wrap">
        {isDisLevelUnknown && (
          <aside className="notice" aria-labelledby="registration-title">
            <h2 id="registration-title">장애 정도를 '모름'으로 답하셨습니다.</h2>
            <p>장애인으로 등록하거나 장애 정도 심사를 받으면 지원을 더 정확하게 안내받을 수 있습니다.</p>
            {registrationLink && (
              <a className="text-link" href={registrationLink} target="_blank" rel="noopener noreferrer">장애인 등록 안내 보기 (새 창)</a>
            )}
          </aside>
        )}
        <div className="result-foot">
          <button type="button" className="btn" onClick={() => window.print()}>인쇄하기<Icon name="print" size={22} /></button>
          <button type="button" className="btn" onClick={restart}>다시 진단하기<Icon name="again" size={22} /></button>
          <p className="note">
            스스로 확인하기 위한 참고 자료이며 의료·복지 판정이 아닙니다. 실제 자격은 신청 기관에서 확인해 주세요.
            결과는 저장되지 않으니 필요하면 인쇄하거나 PDF로 저장해 주세요.
          </p>
        </div>
      </div>
    </Layout>
  );
}
