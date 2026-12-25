import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  THEME_CONSTANTS,
  identityFilterQuery,
  type SelfCheckPolicyItem
} from '@iitp-dabt-platform/common';
import { ALL_POLICIES, usePolicies } from '../../api/hooks';
import { EXTERNAL_LINKS, getAskUrl, getSupportPath } from '../../routes';
import { findGroup, groupPolicies, matchesCondition, type PolicyCondition } from '../../utils/policy';
import { selfCheckStorage } from '../../utils/selfCheckStorage';
import { ErrorState } from '../ui/ErrorState';
import { Icon } from '../ui/Icon';
import { Loading } from '../ui/Spinner';
import { getPolicyTarget } from './policyText';

const WELFARE_CALL = '129';

type ConditionKey = 'region' | 'age' | 'level';

const CONDITIONS: ReadonlyArray<{ key: ConditionKey; label: string; options: ReadonlyArray<[value: string, name: string]> }> = [
  { key: 'region', label: '지역', options: [['', '모든 지역'], ['anyang', '안양시'], ['gyeonggi', '경기도 다른 곳'], ['other', '그 밖의 지역']] },
  { key: 'age', label: '나이', options: [['', '모든 나이'], ['adult', '성인'], ['minor', '미성년']] },
  { key: 'level', label: '장애 정도', options: [['', '모든 장애 정도'], ['severe', '심한 장애'], ['mild', '심하지 않은 장애']] }
];

/** 진단을 마친 탭이면 본인 확인 답으로 시작한다. 고르는 칸이 있는 조건만 쓴다. */
function readCondition(): PolicyCondition {
  const { ageCond, disLevel } = identityFilterQuery(selfCheckStorage.readIdentity());
  return { age: ageCond, level: disLevel };
}

function PolicyDetail({ policy }: { policy: SelfCheckPolicyItem }) {
  const name = policy.policy_name.trim();
  return (
    <div className="policy-more">
      <dl>
        <div><dt>대상</dt><dd>{getPolicyTarget(policy) || '담당 기관에 확인'}</dd></div>
        <div><dt>지역</dt><dd>{policy.region?.trim() || '담당 기관에 확인'}</dd></div>
        <div><dt>신청</dt><dd>주민센터나 담당 기관에 문의</dd></div>
      </dl>
      <div className="policy-act">
        {EXTERNAL_LINKS.policyAssistant && (
          <a className="btn btn--main" href={getAskUrl(`${name} 신청 방법을 알려 주세요.`)} target="_blank" rel="noopener noreferrer">
            이 지원 물어보기<span className="sr-only"> (새 창)</span>
          </a>
        )}
        {policy.link && (
          <a className="btn" href={policy.link} target="_blank" rel="noopener noreferrer">
            안내 누리집 보기<span className="sr-only"> (새 창)</span>
          </a>
        )}
        <a className="btn" href={`tel:${WELFARE_CALL}`}><Icon name="phone" size={22} />{WELFARE_CALL} 보건복지상담센터</a>
      </div>
    </div>
  );
}

interface PolicyRowsProps {
  policies: SelfCheckPolicyItem[];
  openId?: number;
  onToggle: (id: number) => void;
}

/** 두 줄로 놓은 지원 목록. 고르면 바로 아래에 전체 폭으로 내용을 편다. */
function PolicyRows({ policies, openId, onToggle }: PolicyRowsProps) {
  return (
    <ul className="policies">
      {policies.map((policy) => {
        const id = policy.policy_id;
        const isOpen = id === openId;
        return (
          <li key={id} className={isOpen ? 'is-open' : undefined}>
            <button id={`policy-${id}`} type="button" aria-expanded={isOpen} aria-controls={isOpen ? `policy-${id}-more` : undefined} onClick={() => onToggle(id)}>
              <strong>{policy.policy_name.trim()}</strong>
              <span>{[getPolicyTarget(policy), policy.region?.trim()].filter(Boolean).join(', ')}</span>
              <Icon name="chevron" size={24} />
            </button>
            {isOpen && <div id={`policy-${id}-more`}><PolicyDetail policy={policy} /></div>}
          </li>
        );
      })}
    </ul>
  );
}

/** 지역, 나이, 장애 정도를 고르면 맞는 지원 제도만 남긴다 */
export function PolicyFinder() {
  const [params] = useSearchParams();
  const policyId = Number(params.get('policy')) || undefined;
  const [condition, setCondition] = useState(() => (policyId ? {} : readCondition()));
  const [openId, setOpenId] = useState(policyId);
  const countRef = useRef<HTMLHeadingElement>(null);
  const { data, error, refetch } = usePolicies(ALL_POLICIES);

  const themes = THEME_CONSTANTS.ALL_CODES.filter((code) => (params.get('themes') ?? '').split(',').includes(code));
  const themesText = themes.join(',');
  const group = findGroup(params.get('group'));

  const groups = useMemo(() => {
    const matched = (data?.items ?? []).filter(
      (policy) => (!themesText || themesText.split(',').includes(policy.self_rlty_type ?? '')) && matchesCondition(policy, condition)
    );
    return groupPolicies(matched).filter(({ code }) => !group || code === group.code);
  }, [data, condition, themesText, group]);
  const count = groups.reduce((sum, { policies }) => sum + policies.length, 0);
  const total = group ? groupPolicies(data?.items ?? []).find(({ code }) => code === group.code)?.policies.length ?? 0 : data?.total ?? 0;

  // 진단 결과에서 고른 제도로 바로 간다
  useEffect(() => {
    if (!data || !policyId) return;
    setOpenId(policyId);
    const target = document.getElementById(`policy-${policyId}`);
    target?.scrollIntoView();
    target?.focus({ preventScroll: true });
  }, [data, policyId]);

  if (error) return <ErrorState message="지원 정보를 불러오지 못했습니다." onRetry={refetch} />;
  if (!data) return <Loading />;

  const isFiltered = Object.values(condition).some(Boolean);
  const clear = () => {
    setCondition({});
    countRef.current?.focus({ preventScroll: true });
  };
  const toggle = (id: number) => setOpenId((current) => (current === id ? undefined : id));

  return (
    <>
      <div className="support-bar">
        <h2 className="support-count" ref={countRef} tabIndex={-1}><span role="status">{count < total ? `${total}건 중 ${count}건` : `${count}건`}</span></h2>
        <form className="picks-row" aria-label="내 상황 고르기" onSubmit={(e) => e.preventDefault()}>
          {CONDITIONS.map(({ key, label, options }) => {
            const value = condition[key] ?? '';
            return (
              <span key={key} className={value ? 'pick pick--on' : 'pick'}>
                <span aria-hidden="true">{value ? options.find(([code]) => code === value)?.[1] : label}</span>
                <Icon name="chevron" size={22} />
                <select aria-label={label} value={value} onChange={(e) => setCondition((prev) => ({ ...prev, [key]: e.target.value || undefined }))}>
                  {options.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                </select>
              </span>
            );
          })}
        </form>
      </div>
      {(themes.length > 0 || isFiltered) && (
        <div className="support-note">
          {themes.length > 0 && <p>진단 결과에서 고른 영역: {themes.map((code) => THEME_CONSTANTS.THEMES[code].name).join(', ')}</p>}
          {themes.length > 0 && <Link className="text-link" to={getSupportPath()}>모든 영역 보기</Link>}
          {isFiltered && <button type="button" className="text-link" onClick={clear}>조건 지우기</button>}
        </div>
      )}
      {count === 0 && <p className="state">고른 조건에 맞는 지원 제도가 없습니다.</p>}
      {groups.map(({ code, name, policies }) => (
        <section key={code} className="pgroup" aria-labelledby={group ? undefined : `group-${code}`} aria-label={group ? name : undefined}>
          {!group && <h3 id={`group-${code}`}>{name}</h3>}
          <PolicyRows policies={policies} openId={openId} onToggle={toggle} />
        </section>
      ))}
      <p className="note">실제 자격은 신청 기관에서 확인해 주세요.</p>
    </>
  );
}
