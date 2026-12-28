import { FormEvent, useState } from 'react';
import { getAskUrl, getVoiceUrl, OPEN_SERVICE_NOTICE } from '../../routes';
import { Icon } from '../ui/Icon';

/** 적은 질문을 가지고 정책 상담을 새 창으로 연다 */
export function AskBox() {
  const [question, setQuestion] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    window.open(getAskUrl(question), '_blank', 'noopener');
  };

  return (
    <>
      <form className={question.trim() ? 'ask has-text' : 'ask'} onSubmit={handleSubmit}>
        <label htmlFor="ask" className="sr-only">궁금한 지원을 적어 주세요. 정책 상담이 새 창에서 답합니다.</label>
        <input
          id="ask"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="활동지원서비스 신청 방법"
          aria-describedby="ask-note"
          autoComplete="off"
          enterKeyHint="send"
        />
        <a className="ask-voice" href={getVoiceUrl()} target="_blank" rel="noopener noreferrer" aria-label="말로 물어보기 (새 창)"><Icon name="mic" size={30} /></a>
        <button type="submit"><span>물어보기</span><Icon name="right" size={28} /></button>
      </form>
      <p id="ask-note" className="ask-note">{OPEN_SERVICE_NOTICE.ask}</p>
    </>
  );
}
