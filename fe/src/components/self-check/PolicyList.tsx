import {
  AGE_COND_CONSTANTS,
  DIS_LEVEL_CONSTANTS,
  GENDER_CONSTANTS,
  SELF_RLTY_TYPE_CONSTANTS,
  type SelfCheckPolicyItem
} from '@iitp-dabt-platform/common';

/** "mild, severe" 같은 코드 목록을 이름으로 바꾼다. 모두 해당하면 조건이 아니므로 비운다. */
function readableCodes(raw: string | undefined, names: Record<string, { name: string }>, total?: number): string {
  const codes = (raw ?? '').split(',').map((code) => code.trim()).filter(Boolean);
  if (codes.includes('all') || (total && codes.length >= total)) return '';
  return codes.map((code) => names[code]?.name ?? code).join(', ');
}

const joinValues = (values: Array<string | undefined>) => values.map((value) => value?.trim()).filter(Boolean).join(', ');

interface PolicyListProps {
  policies: SelfCheckPolicyItem[];
  headingLevel?: 'h2' | 'h3';
}

export function PolicyList({ policies, headingLevel: Heading = 'h3' }: PolicyListProps) {
  return (
    <>
      <div className="policy-head" aria-hidden="true"><span>정책</span><span>지역</span><span>대상 조건</span></div>
      <ul className="rows policy-rows">
        {policies.map((policy) => {
          const name = policy.policy_name.trim();
          const kinds = [SELF_RLTY_TYPE_CONSTANTS.SELF_REL_TYPES[policy.self_rlty_type ?? 'basic']?.name, policy.category];
          const targets = [
            readableCodes(policy.age_cond, AGE_COND_CONSTANTS.AGE_COND),
            readableCodes(policy.dis_level, DIS_LEVEL_CONSTANTS.DIS_LEVEL, 2),
            readableCodes(policy.gender, GENDER_CONSTANTS.GENDER, 2),
            policy.fin_cond
          ];
          return (
            <li key={policy.policy_id} className="policy">
              <div className="policy-name">
                <Heading>{name}</Heading>
                <p>{joinValues(kinds)}</p>
              </div>
              <p><b>지역 </b>{policy.region?.trim() || '-'}</p>
              <p><b>대상 조건 </b>{joinValues(targets) || '담당 기관에 확인'}</p>
              {policy.link && (
                <a className="btn btn--small" href={policy.link} target="_blank" rel="noopener noreferrer" aria-label={`${name} 자세히 보기 (새 창)`}>
                  자세히 보기 (새 창)
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
