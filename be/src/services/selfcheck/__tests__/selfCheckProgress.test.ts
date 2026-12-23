// 자가진단 진행 중 답 복원 (v1.5.0)
import { restoreIdentityProgress, restoreSelfCheckProgress, SELF_CHECK_AREA_ORDER, SELF_CHECK_QUESTIONS } from '@iitp-dabt-platform/common';

const START = { areaIndex: 0, questionIndex: 0, responses: {} };
const allAnswers = Object.fromEntries(SELF_CHECK_AREA_ORDER.flatMap((a) => SELF_CHECK_QUESTIONS[a].map((q) => [q.id, 3])));

describe('restoreSelfCheckProgress', () => {
  it('저장된 것이 없거나 깨졌으면 첫 문항부터', () => {
    for (const raw of [null, '', '{', '[]', 'null', '"x"', '{"areaIndex":9,"questionIndex":-1}']) {
      expect(restoreSelfCheckProgress(raw)).toEqual(START);
    }
  });

  it('풀던 문항과 답을 되살린다', () => {
    const responses = Object.fromEntries(SELF_CHECK_QUESTIONS.phys.map((q) => [q.id, 4]));
    expect(restoreSelfCheckProgress(JSON.stringify({ areaIndex: 1, questionIndex: 0, responses })))
      .toEqual({ areaIndex: 1, questionIndex: 0, responses });
  });

  it('앞에 답이 빠졌으면 그 문항으로 돌아간다', () => {
    const { PI3: _omit, ...rest } = allAnswers as Record<string, number>;
    expect(restoreSelfCheckProgress(JSON.stringify({ areaIndex: 3, questionIndex: 7, responses: rest })))
      .toMatchObject({ areaIndex: 0, questionIndex: 2 });
  });

  it('범위를 벗어난 값과 모르는 문항은 버린다', () => {
    const { responses } = restoreSelfCheckProgress(JSON.stringify({ areaIndex: 0, questionIndex: 0, responses: { PI1: 6, PI2: '3', PI3: 5, XX: 1 } }));
    expect(responses).toEqual({ PI3: 5 });
  });

  it('모두 답했으면 저장된 위치를 그대로 쓴다', () => {
    expect(restoreSelfCheckProgress(JSON.stringify({ areaIndex: 3, questionIndex: 7, responses: allAnswers })))
      .toMatchObject({ areaIndex: 3, questionIndex: 7 });
  });
});

describe('restoreIdentityProgress', () => {
  it('풀던 단계와 답을 되살리고 틀린 값은 버린다', () => {
    expect(restoreIdentityProgress(null)).toEqual({ questionIndex: 0, responses: {} });
    expect(restoreIdentityProgress(JSON.stringify({ questionIndex: 2, responses: { is_person_with_disability: 'yes', gender: 'female' } })))
      .toEqual({ questionIndex: 2, responses: { is_person_with_disability: 'yes', gender: 'female' } });
    expect(restoreIdentityProgress(JSON.stringify({ questionIndex: 3, responses: { is_person_with_disability: 'yes', gender: 'x' } })))
      .toEqual({ questionIndex: 1, responses: { is_person_with_disability: 'yes' } });
  });
});
