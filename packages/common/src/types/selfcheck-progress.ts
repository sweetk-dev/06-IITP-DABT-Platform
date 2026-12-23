// 자가진단 진행 중 답 저장·복원 (v1.5.0)
//
// 답을 화면 상태에만 두면 새로고침 한 번에 31문항을 다시 풀어야 한다.
// 답할 때마다 탭 단위 저장소(sessionStorage)에 남기고, 다시 열면 풀던 문항으로 돌아온다.
// 탭을 닫으면 지워지므로 여러 사람이 쓰는 PC 에 답이 남지 않는다.
//
// 완료한 답('selfCheckResponses')과 키를 나눈다 — 결과 화면은 그 키가 있으면 진단이 끝난 것으로 본다.
import {
  IDENTITY_QUESTIONS,
  SELF_CHECK_CONSTANTS,
  SELF_CHECK_QUESTIONS,
  type IdentityResponse,
  type SelfCheckAreaType,
  type SelfCheckResponse
} from './selfcheck-logic.js';

export const SELF_CHECK_STORAGE_KEYS = {
  IDENTITY_PROGRESS: 'selfCheckIdentityProgress',
  QUESTIONS_PROGRESS: 'selfCheckQuestionsProgress'
} as const;

/** 문항 화면의 영역 순서 */
export const SELF_CHECK_AREA_ORDER: readonly SelfCheckAreaType[] = ['phys', 'emo', 'econ', 'soc'];

export interface SelfCheckProgressState {
  areaIndex: number;
  questionIndex: number;
  responses: SelfCheckResponse;
}

export interface IdentityProgressState {
  questionIndex: number;
  responses: Partial<IdentityResponse>;
}

function parseObject(raw: string | null): Record<string, any> | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw);
    return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

/**
 * 저장된 진행 상태를 되살린다. 형식이 틀린 답은 버리고,
 * 저장된 위치 앞에 답이 빠진 문항이 있으면 그 문항으로 돌아간다(답이 빠진 채 결과로 가지 않도록).
 */
export function restoreSelfCheckProgress(raw: string | null): SelfCheckProgressState {
  const saved = parseObject(raw);
  const savedResponses = (saved?.responses ?? {}) as Record<string, unknown>;
  const { MIN, MAX } = SELF_CHECK_CONSTANTS.SCORE;
  const responses: Record<string, number> = {};

  const positions = SELF_CHECK_AREA_ORDER.flatMap((area, areaIndex) =>
    SELF_CHECK_QUESTIONS[area].map((question, questionIndex) => ({ id: question.id as string, areaIndex, questionIndex }))
  );
  for (const { id } of positions) {
    const value = savedResponses[id];
    if (typeof value === 'number' && Number.isInteger(value) && value >= MIN && value <= MAX) {
      responses[id] = value;
    }
  }

  const savedPosition = Math.max(0, positions.findIndex(
    (p) => p.areaIndex === saved?.areaIndex && p.questionIndex === saved?.questionIndex
  ));
  const firstMissing = positions.findIndex((p) => responses[p.id] === undefined);
  const { areaIndex, questionIndex } = positions[firstMissing === -1 ? savedPosition : Math.min(savedPosition, firstMissing)];

  return { areaIndex, questionIndex, responses: responses as SelfCheckResponse };
}

/** 본인 확인 단계의 진행 상태를 되살린다. 규칙은 restoreSelfCheckProgress 와 같다. */
export function restoreIdentityProgress(raw: string | null): IdentityProgressState {
  const saved = parseObject(raw);
  const savedResponses = (saved?.responses ?? {}) as Record<string, unknown>;
  const responses: Record<string, string> = {};
  for (const question of IDENTITY_QUESTIONS) {
    const value = savedResponses[question.id];
    if (question.options.some((option) => option.value === value)) {
      responses[question.id] = value as string;
    }
  }

  const last = IDENTITY_QUESTIONS.length - 1;
  const index = Number.isInteger(saved?.questionIndex) ? Math.min(Math.max(saved!.questionIndex, 0), last) : 0;
  const firstMissing = IDENTITY_QUESTIONS.findIndex((question) => responses[question.id] === undefined);

  return {
    questionIndex: firstMissing === -1 ? index : Math.min(index, firstMissing),
    responses: responses as Partial<IdentityResponse>
  };
}
