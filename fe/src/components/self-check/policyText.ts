import {
  AGE_COND_CONSTANTS,
  GENDER_CONSTANTS,
  type SelfCheckPolicyItem
} from '@iitp-dabt-platform/common';

/** 등급제를 없앤 뒤 쓰는 이름 */
const LEVEL_NAMES = { severe: { name: '심한 장애' }, mild: { name: '심하지 않은 장애' } };

/** "mild, severe" 같은 코드 목록을 이름으로 바꾼다. 모두 해당하면 조건이 아니므로 비운다. */
function readableCodes(raw: string | undefined, names: Record<string, { name: string }>, total?: number): string {
  const codes = (raw ?? '').split(',').map((code) => code.trim()).filter(Boolean);
  if (codes.includes('all') || (total && codes.length >= total)) return '';
  return codes.map((code) => names[code]?.name ?? code).join(', ');
}

/** 대상 조건을 한 줄로 쓴다. 적힌 조건이 없으면 빈 문자열이다. */
export function getPolicyTarget(policy: SelfCheckPolicyItem): string {
  return [
    readableCodes(policy.age_cond, AGE_COND_CONSTANTS.AGE_COND),
    readableCodes(policy.dis_level, LEVEL_NAMES, 2),
    readableCodes(policy.gender, GENDER_CONSTANTS.GENDER, 2),
    policy.fin_cond?.trim()
  ].filter(Boolean).join(', ');
}
