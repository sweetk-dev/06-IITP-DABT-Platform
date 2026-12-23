import { Fragment, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  DATA_TYPE_CONSTANTS,
  SORT_CONSTANTS,
  THEME_CONSTANTS,
  expandSearchTerms,
  getRelatedSearchTerms,
  parseKeywords,
  type DataTypeCode,
  type SortOption,
  type ThemeCode
} from '@iitp-dabt-platform/common';
import { useDataSearch, useThemeCounts, useTypeCounts } from '../api/hooks';
import { Layout } from '../components/layout/Layout';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { Icon } from '../components/ui/Icon';
import { Pager } from '../components/ui/Pager';
import { SearchBox } from '../components/ui/SearchBox';
import { Loading } from '../components/ui/Spinner';
import { SuggestedWords } from '../components/ui/SuggestedWords';
import { getDataDetailPath } from '../routes';
import { escapeRegExp, formatDataFormat, formatDisplayDate } from '../utils/format';

const PAGE_SIZE = 20;

/** 주소에 적힌 값 가운데 아는 코드만 남긴다. theme·type 은 예전 주소의 이름이다. */
function readCodes<T extends string>(params: URLSearchParams, names: string[], known: readonly T[]): T[] {
  const values = names.flatMap((name) => (params.get(name) ?? '').split(','));
  return known.filter((code) => values.includes(code));
}

function Highlighted({ text, terms }: { text: string; terms: string[] }) {
  if (terms.length === 0) return <>{text}</>;
  const parts = text.split(new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'i'));
  const lowered = terms.map((term) => term.toLowerCase());
  return (
    <>
      {parts.map((part, i) => (
        lowered.includes(part.toLowerCase()) ? <mark key={i}>{part}</mark> : <Fragment key={i}>{part}</Fragment>
      ))}
    </>
  );
}

export function DataList() {
  const [params, setParams] = useSearchParams();
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const q = params.get('q')?.trim() ?? '';
  const themes = readCodes<ThemeCode>(params, ['themes', 'theme'], THEME_CONSTANTS.ALL_CODES);
  const types = readCodes<DataTypeCode>(params, ['types', 'type'], DATA_TYPE_CONSTANTS.ALL_CODES);
  const sort: SortOption = params.get('sort') === 'alpha' ? 'alpha' : 'recent';
  const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1);
  const filterCount = themes.length + types.length;

  const result = useDataSearch({
    q: q || undefined,
    themes: themes.join(',') || undefined,
    types: types.join(',') || undefined,
    sort,
    page,
    pageSize: PAGE_SIZE
  });
  const themeCounts = useThemeCounts().data as Record<string, number> | null;
  const typeCounts = useTypeCounts().data as Record<string, number> | null;

  const update = (next: { q?: string; themes?: string[]; types?: string[]; sort?: SortOption; page?: number }) => {
    const merged = { q, themes: themes as string[], types: types as string[], sort, page: 1, ...next };
    const search = new URLSearchParams();
    if (merged.q) search.set('q', merged.q);
    if (merged.themes.length) search.set('themes', merged.themes.join(','));
    if (merged.types.length) search.set('types', merged.types.join(','));
    if (merged.sort !== SORT_CONSTANTS.DEFAULT) search.set('sort', merged.sort);
    if (merged.page > 1) search.set('page', String(merged.page));
    setParams(search);
  };

  const toggle = (list: string[], code: string) =>
    list.includes(code) ? list.filter((item) => item !== code) : [...list, code];

  const movePage = (next: number) => {
    update({ page: next });
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView();
  };

  const terms = q ? expandSearchTerms(q).flat() : [];
  const related = q ? getRelatedSearchTerms(q) : [];
  const total = result.data?.total ?? 0;
  const items = result.data?.items ?? [];

  const countText = q ? `"${q}" 검색 결과 ${total}건` : `데이터 ${total}건`;

  return (
    <Layout pageTitle={q ? `"${q}" 검색 결과` : '데이터 찾기'} hideHeaderSearch>
      <div className="wrap">
        <div className="page-head">
          <h1 className="title">데이터 찾기</h1>
          <SearchBox id="data-search" className="find-search" label="데이터 검색" hideLabel defaultValue={q} onSearch={(term) => update({ q: term })} />
          <SuggestedWords />
        </div>

        <div className="find">
          <section className="filter" aria-label="조건 고르기">
            <button type="button" className="btn btn--small filter-toggle" aria-expanded={isFilterOpen} aria-controls="filter-body" onClick={() => setIsFilterOpen((open) => !open)}>
              {isFilterOpen ? '조건 접기' : `조건 고르기${filterCount ? ` (${filterCount}개 고름)` : ''}`}
            </button>
            <div id="filter-body" className={`filter-body ${isFilterOpen ? 'is-open' : ''}`}>
              <fieldset>
                <legend>주제</legend>
                {THEME_CONSTANTS.ALL_CODES.map((code) => (
                  <label key={code}>
                    <input type="checkbox" checked={themes.includes(code)} onChange={() => update({ themes: toggle(themes, code) })} />
                    <span>{THEME_CONSTANTS.THEMES[code].name}</span>
                    {themeCounts && <span className="num">{themeCounts[code] ?? 0}</span>}
                  </label>
                ))}
              </fieldset>
              <fieldset>
                <legend>유형</legend>
                {DATA_TYPE_CONSTANTS.ALL_CODES.map((code) => (
                  <label key={code}>
                    <input type="checkbox" checked={types.includes(code)} onChange={() => update({ types: toggle(types, code) })} />
                    <span>{DATA_TYPE_CONSTANTS.DATA_TYPES[code].name}</span>
                    {typeCounts && <span className="num">{typeCounts[code] ?? 0}</span>}
                  </label>
                ))}
              </fieldset>
            </div>
          </section>

          <section aria-labelledby="data-count" aria-busy={result.loading}>
            <div className="list-bar">
              <h2 id="data-count" ref={headingRef} tabIndex={-1}>
                <span role="status">{result.data ? countText : result.error ? '데이터 목록' : '데이터를 찾고 있습니다.'}</span>
              </h2>
              <div className="sort" role="group" aria-label="정렬">
                {SORT_CONSTANTS.ALL_CODES.map((code) => (
                  <button key={code} type="button" aria-pressed={sort === code} onClick={() => update({ sort: code })}>
                    {SORT_CONSTANTS.SORT_OPTIONS[code].name}
                  </button>
                ))}
              </div>
            </div>

            {related.length > 0 && total > 0 && <p className="note">비슷한 말도 함께 찾았습니다: {related.join(', ')}</p>}

            {filterCount > 0 && (
              <div className="chosen">
                {themes.map((code) => (
                  <button key={code} type="button" onClick={() => update({ themes: toggle(themes, code) })}>
                    {THEME_CONSTANTS.THEMES[code].name}<span className="sr-only"> 조건 지우기</span><Icon name="close" size={16} />
                  </button>
                ))}
                {types.map((code) => (
                  <button key={code} type="button" onClick={() => update({ types: toggle(types, code) })}>
                    {DATA_TYPE_CONSTANTS.DATA_TYPES[code].name}<span className="sr-only"> 조건 지우기</span><Icon name="close" size={16} />
                  </button>
                ))}
                <button type="button" className="text-link" onClick={() => update({ themes: [], types: [] })}>조건 모두 지우기</button>
              </div>
            )}

            {result.error ? (
              <ErrorState
                message="목록을 불러오지 못했습니다."
                description="잠시 뒤 다시 시도해 주세요."
                onRetry={result.refetch}
                retryText="다시 시도"
              />
            ) : !result.data ? (
              <Loading />
            ) : items.length === 0 ? (
              <EmptyState title={q ? `"${q}"에 맞는 데이터가 없습니다.` : '고른 조건에 맞는 데이터가 없습니다.'}>
                {q && <p>{filterCount > 0 ? '고른 조건을 지우거나 단어를 줄여 보세요.' : '단어를 줄이거나 추천 단어로 찾아 보세요.'}</p>}
                {filterCount > 0 && (
                  <button type="button" className="btn btn--small" onClick={() => update({ themes: [], types: [] })}>조건 모두 지우기</button>
                )}
              </EmptyState>
            ) : (
              <ul className={`rows ${result.loading ? 'is-busy' : ''}`}>
                {items.map((item) => (
                  <li key={item.id}>
                    <Link className="data-row" to={getDataDetailPath(item.id)}>
                      <strong><Highlighted text={item.title} terms={terms} /></strong>
                      <span className="meta">
                        <span>{item.src_org_name}</span>
                        <span>{formatDisplayDate(item.src_latest_chn_dt)} 갱신</span>
                        <span className="wide-only">{formatDataFormat(item.data_format)}</span>
                        {parseKeywords(item.data_keywords).length > 0 && (
                          <span className={q ? undefined : 'wide-only'}><Highlighted text={parseKeywords(item.data_keywords).join(', ')} terms={terms} /></span>
                        )}
                      </span>
                      <span className="tags">
                        <span className="tag">{DATA_TYPE_CONSTANTS.DATA_TYPES[item.data_type]?.name}</span>
                        {item.self_rlty_type && item.self_rlty_type !== 'basic' && (
                          <span className="tag">{THEME_CONSTANTS.THEMES[item.self_rlty_type as ThemeCode]?.name}</span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {result.data && <Pager page={page} totalPages={result.data.totalPages} onChange={movePage} />}
          </section>
        </div>
      </div>
    </Layout>
  );
}
