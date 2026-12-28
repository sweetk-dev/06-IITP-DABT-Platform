import {
  SELF_CHECK_STORAGE_KEYS,
  restoreIdentityProgress,
  restoreSelfCheckProgress,
  type IdentityResponse,
  type SelfCheckResponse
} from '@iitp-dabt-platform/common';

const IDENTITY_KEY = 'selfCheckUserInfo';
const RESPONSES_KEY = 'selfCheckResponses';

function read<T>(key: string): T | null {
  try {
    const raw = sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 저장할 수 없는 브라우저에서도 진단은 계속할 수 있다
  }
}

/** 탭을 닫으면 지워지는 저장소에만 답을 둔다 */
export const selfCheckStorage = {
  readIdentity: () => read<IdentityResponse>(IDENTITY_KEY),
  saveIdentity: (value: IdentityResponse) => write(IDENTITY_KEY, value),
  readResponses: () => read<SelfCheckResponse>(RESPONSES_KEY),
  saveResponses: (value: SelfCheckResponse) => write(RESPONSES_KEY, value),
  readIdentityProgress: () => restoreIdentityProgress(JSON.stringify(read(SELF_CHECK_STORAGE_KEYS.IDENTITY_PROGRESS))),
  saveIdentityProgress: (value: unknown) => write(SELF_CHECK_STORAGE_KEYS.IDENTITY_PROGRESS, value),
  readQuestionsProgress: () => restoreSelfCheckProgress(JSON.stringify(read(SELF_CHECK_STORAGE_KEYS.QUESTIONS_PROGRESS))),
  saveQuestionsProgress: (value: unknown) => write(SELF_CHECK_STORAGE_KEYS.QUESTIONS_PROGRESS, value),
  clear: () => {
    try {
      [IDENTITY_KEY, RESPONSES_KEY, 'selfCheckResults', ...Object.values(SELF_CHECK_STORAGE_KEYS)].forEach((key) =>
        sessionStorage.removeItem(key)
      );
    } catch {
      // 저장소를 쓸 수 없으면 지울 답도 없다
    }
  }
};
