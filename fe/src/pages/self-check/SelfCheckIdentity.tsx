import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IDENTITY_QUESTIONS, type IdentityResponse } from '@iitp-dabt-platform/common';
import { SelfCheckLayout, SelfCheckQuestion } from '../../components/self-check';
import { ROUTE_PATHS } from '../../routes';
import { selfCheckStorage } from '../../utils/selfCheckStorage';

export function SelfCheckIdentity() {
  const navigate = useNavigate();
  const [saved] = useState(selfCheckStorage.readIdentityProgress);
  const [index, setIndex] = useState(saved.questionIndex);
  const [responses, setResponses] = useState<Partial<IdentityResponse>>(saved.responses);

  const question = IDENTITY_QUESTIONS[index];
  const isLast = index === IDENTITY_QUESTIONS.length - 1;

  useEffect(() => {
    selfCheckStorage.saveIdentityProgress({ questionIndex: index, responses });
  }, [index, responses]);

  const handleNext = () => {
    if (!isLast) {
      setIndex(index + 1);
      return;
    }
    selfCheckStorage.saveIdentity(responses as IdentityResponse);
    navigate(ROUTE_PATHS.SELF_CHECK_QUESTIONS);
  };

  return (
    <SelfCheckLayout pageTitle={`본인 확인 ${index + 1}번째`}>
      <SelfCheckQuestion<string>
        questionId={question.id}
        question={question.question}
        note="맞는 지원 정보를 고르는 데 씁니다. 서버에 저장하지 않습니다."
        stepText="본인 확인"
        totalText={`${IDENTITY_QUESTIONS.length}문항 중 ${index + 1}번째`}
        progress={(index + 1) / IDENTITY_QUESTIONS.length}
        variant="choice"
        options={question.options.map((option) => ({ value: option.value as string, label: option.label }))}
        value={responses[question.id] as string | undefined}
        onChange={(value) => setResponses((prev) => ({ ...prev, [question.id]: value }))}
        autoAdvance={!isLast}
        nextText={isLast ? '진단으로' : '다음'}
        onPrevious={() => (index === 0 ? navigate(ROUTE_PATHS.SELF_CHECK_START) : setIndex(index - 1))}
        onNext={handleNext}
      />
    </SelfCheckLayout>
  );
}
