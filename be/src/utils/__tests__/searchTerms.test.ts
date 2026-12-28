// 데이터 검색어 확장 (v1.5.0)
jest.mock('../../config/logger', () => ({ logger: { debug: jest.fn(), info: jest.fn(), warn: jest.fn(), error: jest.fn() } }));
import { expandSearchTerms, getRelatedSearchTerms, SUGGESTED_SEARCH_WORDS } from '@iitp-dabt-platform/common';
import { processSearchTerms } from '../response';

// 실제 데이터명·키워드 일부
const DATA: Array<[string, string]> = [
  ['경기 버스 노선·정류소·저상버스 운행 정보', '버스노선, 정류소, 저상버스'],
  ['건물 장애인편의시설 정보', '편의시설, 승강기, 장애인화장실'],
  ['무장애(Barrier Free) 관광지 시설 정보', '무장애여행, 편의시설'],
  ['철도 역사 교통약자 편의설비 정보', '철도역, 엘리베이터, 휠체어리프트'],
  ['전동보장구 충전·수리 지원 거점 정보', '급속충전기, 보조기기 수리, 이동지원'],
  ['장애인 구인 정보', '사업자명, 모집대상, 모집기간'],
  ['장애인 구직자 현황', '희망구직조건, 구직자정보, 기관분류'],
  ['장애인 의료이용 현황', '의료이용빈도, 연령별, 진료유형별'],
  ['진로 및 직업교육 실시 여부', '교육여부, 특수학교, 특수학급'],
  ['공중 화장실 위치 및 시설 정보', '공중화장실, 위치정보, 시도별'],
  ['우울수준', '우울, 외로움, 장애유형별'],
];

const find = (q: string) => DATA.filter(([title, keywords]) =>
  expandSearchTerms(q).every((terms) => terms.some((t) => title.includes(t) || keywords.includes(t)))
).map(([title]) => title);

describe('expandSearchTerms', () => {
  it('일상어로 관련 데이터를 찾는다', () => {
    expect(find('휠체어')).toHaveLength(5);
    expect(find('일자리')).toEqual(expect.arrayContaining(['장애인 구인 정보', '장애인 구직자 현황']));
    expect(find('마음건강')).toEqual(['우울수준']);
  });

  it('권하는 검색어는 모두 결과가 있다', () => {
    for (const word of SUGGESTED_SEARCH_WORDS) expect(find(word).length).toBeGreaterThan(0);
  });

  it('구체적인 말은 관련 없는 결과로 넓히지 않는다', () => {
    expect(find('저상버스')).toEqual(['경기 버스 노선·정류소·저상버스 운행 정보']);
    expect(expandSearchTerms('저상버스')).toEqual([['저상버스']]);
  });

  it('낱말이 여러 개면 모두 맞아야 한다', () => {
    expect(find('휠체어 버스')).toEqual(['경기 버스 노선·정류소·저상버스 운행 정보']);
    expect(find('휠체어 없는말')).toEqual([]);
  });

  it('빈 검색어는 조건이 없다', () => {
    expect(expandSearchTerms('   ')).toEqual([]);
    expect(expandSearchTerms(undefined)).toEqual([]);
  });

  it('함께 찾은 말에는 입력한 말을 넣지 않는다', () => {
    expect(getRelatedSearchTerms('구인')).not.toContain('구인');
    expect(getRelatedSearchTerms('저상버스')).toEqual([]);
  });

  it('LIKE 특수문자를 이스케이프한다', () => {
    expect(processSearchTerms('100%')).toEqual([['100\\%']]);
    expect(processSearchTerms('a_b\\c')).toEqual([['a\\_b\\\\c']]);
  });
});
