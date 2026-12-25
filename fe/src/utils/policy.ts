import type { SelfCheckPolicyItem } from '@iitp-dabt-platform/common';

/** 원자료의 분류를 무엇을 받는지 알 수 있는 말로 바꾼다. 여기 없는 분류는 마지막 묶음에 넣는다. */
const GROUPS = [
  { code: 'money', name: '매달 받거나 빌리는 돈', category: '생활 안정 지원' },
  { code: 'discount', name: '요금 할인', category: '생활요금 감면' },
  { code: 'care', name: '돌봄과 보조기기', category: '생활 지원' },
  { code: 'work', name: '일자리와 자산', category: '장애인 자립기반' },
  { code: 'tax', name: '세금 줄이기', category: '세금 지원' },
  { code: 'move', name: '이동', category: '이동 지원' },
  { code: 'rights', name: '상담과 권리', category: '장애인서비스' }
] as const;
const REST = { code: 'etc', name: '등록과 시설' } as const;

export interface PolicyGroup {
  code: string;
  name: string;
  policies: SelfCheckPolicyItem[];
}

export function groupPolicies(policies: SelfCheckPolicyItem[]): PolicyGroup[] {
  const known = new Set<string>(GROUPS.map((group) => group.category));
  return [
    ...GROUPS.map(({ code, name, category }) => ({ code, name, policies: policies.filter((policy) => policy.category?.trim() === category) })),
    { ...REST, policies: policies.filter((policy) => !known.has(policy.category?.trim())) }
  ].filter((group) => group.policies.length > 0);
}

export const getGroupName = (category?: string) => GROUPS.find((group) => group.category === category?.trim())?.name ?? REST.name;

/** 비워 둔 칸은 조건을 따지지 않는다 */
export interface PolicyCondition {
  region?: string;
  age?: string;
  level?: string;
  gender?: string;
}

const includesCode = (raw: string | undefined, code: string, all?: string) => {
  const codes = (raw ?? '').split(',').map((value) => value.trim()).filter(Boolean);
  return codes.length === 0 || codes.includes(code) || (all !== undefined && codes.includes(all));
};

/** 전국 제도는 어디서나 받는다. 안양시에 살면 경기도와 안양시 제도를 함께 받는다. */
const REGION_REACH: Record<string, string[]> = { anyang: ['경기도', '안양시'], gyeonggi: ['경기도'], other: [] };

export function matchesCondition(policy: SelfCheckPolicyItem, { region, age, level, gender }: PolicyCondition): boolean {
  const place = policy.region?.trim() ?? '';
  const isLocal = /도$|시$|군$|구$/.test(place);
  if (region && isLocal && !(REGION_REACH[region] ?? []).includes(place)) return false;
  if (age && !includesCode(policy.age_cond, age, 'all')) return false;
  if (level && !includesCode(policy.dis_level, level)) return false;
  return !gender || includesCode(policy.gender, gender);
}
