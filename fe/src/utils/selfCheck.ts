import { SELF_CHECK_CONSTANTS } from '@iitp-dabt-platform/common';

/** 문항 수로 어림한 진단 시간(분) */
export const getSelfCheckMinutes = () =>
  Math.round((SELF_CHECK_CONSTANTS.TOTAL_QUESTIONS.SELF_CHECK * SELF_CHECK_CONSTANTS.TIME_PER_QUESTION) / 60);
