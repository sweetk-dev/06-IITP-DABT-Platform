import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  SELF_CHECK_AREA_ORDER,
  SELF_CHECK_CONSTANTS,
  SELF_CHECK_QUESTIONS,
  getAreaName,
  type SelfCheckResponse
} from '@iitp-dabt-platform/common';
import { SelfCheckLayout, SelfCheckQuestion } from '../../components/self-check';
import { ROUTE_PATHS } from '../../routes';
import { selfCheckStorage } from '../../utils/selfCheckStorage';

const { MIN, MAX } = SELF_CHECK_CONSTANTS.SCORE;
const SCALE_ENDS: [string, string] = ['전혀 아니다', '매우 그렇다'];

/** 뜻이 정해진 양 끝에만 이름을 붙인다. 2~4 에 새 이름을 붙이면 척도의 뜻이 달라진다. */
const SCALE_OPTIONS = Array.from({ length: MAX - MIN + 1 }, (_, i) => {
  const value = MIN + i;
  const end = value === MIN ? SCALE_ENDS[0] : value === MAX ? SCALE_ENDS[1] : '';
  return { value, label: String(value), ariaLabel: end ? `${value} ${end}` : undefined };
});

const STEPS = SELF_CHECK_AREA_ORDER.flatMap((area, areaIndex) =>
  SELF_CHECK_QUESTIONS[area].map((question, questionIndex) => ({
    ...question,
    area,
    areaIndex,
    questionIndex,
    areaTotal: SELF_CHECK_QUESTIONS[area].length
  }))
);

export function SelfCheckQuestions() {
  const navigate = useNavigate();
  const [identity] = useState(selfCheckStorage.readIdentity);
  const [saved] = useState(selfCheckStorage.readQuestionsProgress);
  const [responses, setResponses] = useState<SelfCheckResponse>(saved.responses);
  const [index, setIndex] = useState(() =>
    STEPS.findIndex((step) => step.areaIndex === saved.areaIndex && step.questionIndex === saved.questionIndex)
  );

  const step = STEPS[index];
  const isLast = index === STEPS.length - 1;

  useEffect(() => {
    if (!identity) return;
    selfCheckStorage.saveQuestionsProgress({ areaIndex: step.areaIndex, questionIndex: step.questionIndex, responses });
  }, [identity, step, responses]);

  if (!identity) return <Navigate to={ROUTE_PATHS.SELF_CHECK_IDENTITY} replace />;

  const handleNext = () => {
    if (!isLast) {
      setIndex(index + 1);
      return;
    }
    selfCheckStorage.saveResponses(responses);
    navigate(ROUTE_PATHS.SELF_CHECK_RESULT);
  };

  return (
    <SelfCheckLayout pageTitle={`자립 진단 ${index + 1}번째 문항`}>
      <SelfCheckQuestion<number>
        questionId={step.id}
        question={step.question}
        stepText={`${getAreaName(step.area)} ${step.questionIndex + 1} / ${step.areaTotal}`}
        totalText={`${STEPS.length}문항 중 ${index + 1}번째`}
        progress={(index + 1) / STEPS.length}
        variant="scale"
        options={SCALE_OPTIONS}
        scaleEnds={SCALE_ENDS}
        value={responses[step.id]}
        onChange={(value) => setResponses((prev) => ({ ...prev, [step.id]: value }))}
        autoAdvance={!isLast}
        nextText={isLast ? '결과 보기' : '다음'}
        onPrevious={() => (index === 0 ? navigate(ROUTE_PATHS.SELF_CHECK_IDENTITY) : setIndex(index - 1))}
        onNext={handleNext}
      />
    </SelfCheckLayout>
  );
}
