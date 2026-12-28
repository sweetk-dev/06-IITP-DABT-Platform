// 데이터 검색어 확장 (v1.5.0)
//
// 데이터명은 통계·행정 용어로 되어 있어 일상어로 찾으면 결과가 없었다(예: "휠체어"·"일자리" 0건).
// 입력한 말마다 데이터에서 실제로 쓰는 말을 함께 찾는다. BE 조회와 FE 안내·강조가 같은 표를 쓴다.
//
// 한쪽 방향으로만 넓힌다: "휠체어" → "저상버스" 는 찾지만, "저상버스" → "엘리베이터" 처럼
// 구체적인 말을 넓은 말로 되돌리지 않는다(관련 없는 결과가 섞이는 것을 막는다).

interface SearchTermGroup {
  /** 이용자가 입력하는 말 */
  words: readonly string[];
  /** 데이터명·키워드에 쓰인 말 */
  related: readonly string[];
}

const SEARCH_TERM_GROUPS: readonly SearchTermGroup[] = [
  { words: ['휠체어', '전동휠체어', '수동휠체어'], related: ['저상버스', '보장구', '편의시설', '편의설비', '엘리베이터', '무장애'] },
  { words: ['이동', '이동권', '교통', '배리어프리'], related: ['저상버스', '편의설비', '편의시설', '엘리베이터', '무장애', '보장구'] },
  { words: ['엘리베이터', '승강기', '리프트'], related: ['엘리베이터', '승강기', '휠체어리프트', '편의설비'] },
  { words: ['지하철', '전철', '기차', '지하철역'], related: ['지하철', '철도'] },
  { words: ['화장실'], related: ['화장실'] },
  { words: ['충전소', '충전', '충전기'], related: ['충전'] },
  { words: ['일자리', '취업', '취직', '직장', '직업', '채용', '구직', '구인'], related: ['고용', '구인', '구직', '취업', '직업교육'] },
  { words: ['창업', '사업'], related: ['창업'] },
  { words: ['교육', '학교', '강의', '훈련', '배우기'], related: ['교육', '강좌', '훈련', '특수학교'] },
  { words: ['병원', '의료', '건강', '치료', '진료'], related: ['의료', '진료', '질환', '생활체육', '정신건강'] },
  { words: ['운동', '체육', '스포츠'], related: ['운동', '체육'] },
  { words: ['마음', '심리', '마음건강', '정신건강', '우울증'], related: ['우울', '스트레스', '정신건강', '자아존중감', '회복탄력성'] },
  { words: ['돌봄', '간병', '도우미', '활동지원', '활동지원사', '보호자'], related: ['돌봄', '일상지원'] },
  { words: ['친구', '인간관계', '대인관계'], related: ['친구', '지인', '교류', '사회적 지지'] },
  { words: ['여행', '관광', '나들이'], related: ['여행', '관광'] },
  { words: ['보조기구', '보장구', '보조기기'], related: ['보조기기', '보장구'] },
  { words: ['복지관', '복지시설'], related: ['복지시설'] },
  { words: ['인구', '장애인수', '장애인구'], related: ['등록장애인'] },
];

const RELATED_BY_WORD: ReadonlyMap<string, readonly string[]> = new Map(
  SEARCH_TERM_GROUPS.flatMap((group) => group.words.map((word) => [word, group.related] as const))
);

/** 결과가 없을 때 권하는 검색어 — 모두 위 표에 있거나 데이터명에 쓰인 말이다 */
export const SUGGESTED_SEARCH_WORDS = ['휠체어', '일자리', '병원', '여행', '교육', '화장실'] as const;

/**
 * 검색어를 "낱말마다 찾을 말 목록" 으로 바꾼다.
 * 낱말끼리는 모두 맞아야 하고(AND), 한 낱말 안의 말은 하나만 맞으면 된다(OR).
 *
 * @example expandSearchTerms('휠체어 버스') // [['휠체어', '저상버스', …], ['버스']]
 */
export function expandSearchTerms(query?: string | null): string[][] {
  const words = (query ?? '').trim().split(/\s+/).filter(Boolean);
  return words.map((word) => Array.from(new Set([word, ...(RELATED_BY_WORD.get(word) ?? [])])));
}

/** 화면 안내용 — 입력한 말 외에 함께 찾은 말 */
export function getRelatedSearchTerms(query?: string | null): string[] {
  const words = (query ?? '').trim().split(/\s+/).filter(Boolean);
  const related = expandSearchTerms(query).flat().filter((term) => !words.includes(term));
  return Array.from(new Set(related));
}
