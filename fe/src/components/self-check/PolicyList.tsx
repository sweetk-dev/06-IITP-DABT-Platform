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

interface PolicyListProps {
  policies: SelfCheckPolicyItem[];
  headingLevel?: 'h2' | 'h3';
}

export function PolicyList({ policies, headingLevel: Heading = 'h3' }: PolicyListProps) {
  return (
    <ul className="rows">
      {policies.map((policy) => {
        const conditions: Array<[string, string]> = [
          ['영역', SELF_RLTY_TYPE_CONSTANTS.SELF_REL_TYPES[policy.self_rlty_type ?? 'basic']?.name ?? ''],
          ['분류', policy.category ?? ''],
          ['지역', policy.region ?? ''],
          ['나이', readableCodes(policy.age_cond, AGE_COND_CONSTANTS.AGE_COND)],
          ['장애 정도', readableCodes(policy.dis_level, DIS_LEVEL_CONSTANTS.DIS_LEVEL, 2)],
          ['성별', readableCodes(policy.gender, GENDER_CONSTANTS.GENDER, 2)],
          ['소득', policy.fin_cond ?? '']
        ];
        return (
          <li key={policy.policy_id} className="policy">
            <div>
              <Heading>{policy.policy_name.trim()}</Heading>
              <p className="meta">
                {conditions.filter(([, value]) => value.trim()).map(([label, value]) => <span key={label}><b>{label}</b>{value.trim()}</span>)}
              </p>
            </div>
            {policy.link && (
              <a className="btn btn--small" href={policy.link} target="_blank" rel="noopener noreferrer" aria-label={`${policy.policy_name.trim()} 자세히 보기 (새 창)`}>
                자세히 보기 (새 창)
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
