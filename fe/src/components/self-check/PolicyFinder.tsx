import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  THEME_CONSTANTS,
  identityFilterQuery,
  type SelfCheckPolicyItem
} from '@iitp-dabt-platform/common';
import { ALL_POLICIES, usePolicies } from '../../api/hooks';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { EXTERNAL_LINKS, getAskUrl, getSupportPath } from '../../routes';
import { getGroupName, groupPolicies, matchesCondition, type PolicyCondition, type PolicyGroup } from '../../utils/policy';
import { publicAsset } from '../../utils/publicAsset';
import { selfCheckStorage } from '../../utils/selfCheckStorage';
import { ErrorState } from '../ui/ErrorState';
import { Icon } from '../ui/Icon';
import { Loading } from '../ui/Spinner';
import { getPolicyTarget } from './policyText';

/** 묶음에서 먼저 보여 주는 건수 */
const FOLD_COUNT = 6;
const WELFARE_CALL = '129';

type ConditionKey = 'region' | 'age' | 'level';

const CONDITIONS: ReadonlyArray<{ key: ConditionKey; before: string; label: string; options: ReadonlyArray<[value: string, name: string]> }> = [
  { key: 'region', before: '사는 곳은', label: '사는 곳', options: [['', '어디든'], ['anyang', '안양시'], ['gyeonggi', '경기도 다른 곳'], ['other', '그 밖의 지역']] },
  { key: 'age', before: '나이는', label: '나이', options: [['', '모두'], ['adult', '성인'], ['minor', '미성년']] },
  { key: 'level', before: '장애 정도는', label: '장애 정도', options: [['', '모두'], ['severe', '심한 장애'], ['mild', '심하지 않은 장애']] }
];

/** 진단을 마친 탭이면 본인 확인 답으로 시작한다 */
function readCondition(): PolicyCondition {
  const { ageCond, disLevel, gender } = identityFilterQuery(selfCheckStorage.readIdentity());
  return { age: ageCond, level: disLevel, gender };
}

function PolicyPanel({ policy }: { policy: SelfCheckPolicyItem }) {
  const name = policy.policy_name.trim();
  return (
    <div className="panel-text">
      <p>{getGroupName(policy.category)}</p>
      <h3>{name}</h3>
      <dl>
        <div><dt>대상</dt><dd>{getPolicyTarget(policy) || '담당 기관에 확인'}</dd></div>
        <div><dt>지역</dt><dd>{policy.region?.trim() || '담당 기관에 확인'}</dd></div>
        <div><dt>신청</dt><dd>주민센터나 담당 기관에 문의</dd></div>
      </dl>
      <div className="panel-act">
        {EXTERNAL_LINKS.policyAssistant && (
          <a className="btn btn--ink" href={getAskUrl(`${name} 신청 방법을 알려 주세요.`)} target="_blank" rel="noopener noreferrer">
            이 지원 물어보기<span className="sr-only"> (새 창)</span><Icon name="mic" size={22} />
          </a>
        )}
        {policy.link && (
          <a className="btn btn--white" href={policy.link} target="_blank" rel="noopener noreferrer">
            안내 누리집 보기<span className="sr-only"> (새 창)</span><Icon name="external" size={22} />
          </a>
        )}
        <a className="btn btn--white" href={`tel:${WELFARE_CALL}`}>{WELFARE_CALL} 보건복지상담센터<Icon name="phone" size={22} /></a>
      </div>
    </div>
  );
}

interface GroupProps {
  group: PolicyGroup;
  selectedId?: number;
  /** 넓은 화면에서는 옆 칸에, 좁은 화면에서는 고른 줄 바로 아래에 내용을 편다 */
  isWide: boolean;
  isOpen: boolean;
  onSelect: (id: number) => void;
}

function Group({ group, selectedId, isWide, isOpen, onSelect }: GroupProps) {
  const [isUnfolded, setIsUnfolded] = useState(isOpen);
  const items = isUnfolded ? group.policies : group.policies.slice(0, FOLD_COUNT);
  const hidden = group.policies.length - items.length;

  return (
    <section className="pgroup" id={`group-${group.code}`} tabIndex={-1} aria-labelledby={`group-${group.code}-name`}>
      <h3 id={`group-${group.code}-name`}>{group.name} <b>{group.policies.length}</b></h3>
      <ul>
        {items.map((policy) => {
          const isSelected = policy.policy_id === selectedId;
          const region = policy.region?.trim();
          const isRepeated = group.policies.some((other) => other !== policy && other.policy_name.trim() === policy.policy_name.trim());
          return (
            <li key={policy.policy_id}>
              <button
                id={`policy-${policy.policy_id}`}
                type="button"
                aria-pressed={isWide ? isSelected : undefined}
                aria-expanded={isWide ? undefined : isSelected}
                onClick={() => onSelect(policy.policy_id)}
              >
                {policy.policy_name.trim()}
                {region && (region !== '전국' || isRepeated) && <span>{region}</span>}
              </button>
              {!isWide && isSelected && <div className="panel panel--inline"><PolicyPanel policy={policy} /></div>}
            </li>
          );
        })}
      </ul>
      {hidden > 0 && <button type="button" className="text-link" onClick={() => setIsUnfolded(true)}>{hidden}건 더 보기<Icon name="chevron" size={20} /></button>}
    </section>
  );
}

/** 사는 곳, 나이, 장애 정도를 문장으로 고르면 맞는 지원 제도만 남긴다 */
export function PolicyFinder() {
  const [params] = useSearchParams();
  const isWide = useMediaQuery('(min-width: 1024px)');
  const policyId = Number(params.get('policy'));
  const [condition, setCondition] = useState(readCondition);
  const [selectedId, setSelectedId] = useState<number | undefined>(policyId || undefined);
  const { data, error, refetch } = usePolicies(ALL_POLICIES);

  const themes = THEME_CONSTANTS.ALL_CODES.filter((code) => (params.get('themes') ?? '').split(',').includes(code));
  const themesText = themes.join(',');
  const groupCode = params.get('group');

  const policies = useMemo(
    () => (data?.items ?? []).filter((policy) => (!themesText || themesText.split(',').includes(policy.self_rlty_type ?? '')) && matchesCondition(policy, condition)),
    [data, condition, themesText]
  );
  const groups = groupPolicies(policies);
  const half = Math.ceil(groups.length / 2);
  const columns = isWide ? [groups.filter((_, i) => i % 2 === 0), groups.filter((_, i) => i % 2 === 1)] : [groups.slice(0, half), groups.slice(half)];

  // 홈에서 고른 묶음이나 진단 결과에서 고른 제도로 바로 간다
  useEffect(() => {
    if (!data || !(groupCode || policyId)) return;
    const target = document.getElementById(policyId ? `policy-${policyId}` : `group-${groupCode}`);
    target?.scrollIntoView();
    target?.focus({ preventScroll: true });
  }, [data, groupCode, policyId]);

  const isFiltered = Object.values(condition).some(Boolean);
  const inTarget = groups.find((group) => group.code === groupCode)?.policies[0];
  const selected = policies.find((policy) => policy.policy_id === selectedId) ?? (isWide ? inTarget ?? groups[0]?.policies[0] : undefined);

  const select = (id: number) => setSelectedId((current) => (!isWide && current === id ? undefined : id));

  return (
    <>
      <form className="wrap sentence" aria-label="내 상황 고르기" onSubmit={(e) => e.preventDefault()}>
        {CONDITIONS.map(({ key, before, label, options }) => (
          <span key={key} className="keep">
            <span aria-hidden="true">{before}</span>{' '}
            <span className="pick">
              {/* 칸의 폭을 고른 말에 맞춘다 */}
              <span aria-hidden="true">{options.find(([value]) => value === (condition[key] ?? ''))?.[1]}</span>
              <select aria-label={label} value={condition[key] ?? ''} onChange={(e) => setCondition((prev) => ({ ...prev, [key]: e.target.value || undefined }))}>
                {options.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
              </select>
              <Icon name="chevron" size={28} />
            </span>
          </span>
        ))}
      </form>

      {error ? (
        <div className="wrap"><ErrorState message="지원 정보를 불러오지 못했습니다." onRetry={refetch} /></div>
      ) : !data ? (
        <div className="wrap"><Loading /></div>
      ) : (
        <div className="finder">
          <div className="finder-list">
            <h2 className="count"><span role="status"><b>{policies.length}</b>건을 확인해 보세요</span></h2>
            {(themes.length > 0 || isFiltered) && (
              <div className="chosen">
                {themes.length > 0 && <p className="note">진단 결과에서 고른 영역: {themes.map((code) => THEME_CONSTANTS.THEMES[code].name).join(', ')}</p>}
                {themes.length > 0 && <Link className="text-link" to={getSupportPath('policies')}>모든 영역 보기</Link>}
                {isFiltered && <button type="button" className="text-link" onClick={() => setCondition({})}>전체 {data.total}건 보기</button>}
              </div>
            )}
            {groups.length === 0 && <p className="state">고른 조건에 맞는 지원 제도가 없습니다.</p>}
            <div className="finder-cols">
              {columns.map((column, i) => (
                <div key={i}>
                  {column.map((group) => (
                    <Group key={group.code} group={group} selectedId={selected?.policy_id} isWide={isWide} isOpen={group.code === groupCode || group.policies.some((policy) => policy.policy_id === policyId)} onSelect={select} />
                  ))}
                </div>
              ))}
            </div>
            <p className="note">실제 자격은 신청 기관에서 확인해 주세요.</p>
          </div>
          {isWide && selected && (
            <aside className="panel" aria-label="고른 지원 제도">
              <div className="panel-stick">
                <PolicyPanel policy={selected} />
                <img src={publicAsset('/walk-b-pair.png')} alt="" width={523} height={574} />
              </div>
            </aside>
          )}
        </div>
      )}
    </>
  );
}
