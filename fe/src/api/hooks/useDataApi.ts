import { dataService } from '../services';
import { useQuery } from './useQuery';
import { DATA_SEARCH_DEFAULTS, type DataSearchQuery } from '@iitp-dabt-platform/common';

const DEFAULT_PREVIEW_LIMIT = 100;

/** 상세 화면이 한 번에 불러오는 행 수 */
export const PREVIEW_LIMIT = Number(import.meta.env.VITE_API_DATA_PREVIEW_LIMIT) || DEFAULT_PREVIEW_LIMIT;

export function useLatestData(limit: number) {
  return useQuery(`latest:${limit}`, () => dataService.getLatestData({ limit }));
}

export function useThemeCounts() {
  return useQuery('theme-counts', () => dataService.getThemeCounts());
}

export function useTypeCounts() {
  return useQuery('type-counts', () => dataService.getTypeCounts());
}

export function useDataSearch(params: DataSearchQuery) {
  const query = { page: DATA_SEARCH_DEFAULTS.PAGE, pageSize: DATA_SEARCH_DEFAULTS.PAGE_SIZE, sort: DATA_SEARCH_DEFAULTS.SORT, ...params };
  return useQuery(JSON.stringify(query), () => dataService.searchData(query), true);
}

/** id 가 0 이면 조회하지 않는다 */
export function useDataDetail(id: number) {
  return useQuery(id ? `detail:${id}` : null, () => dataService.getDataDetail(id));
}

export function useDataPreview(id: number) {
  return useQuery(id ? `preview:${id}` : null, () => dataService.getDataPreview(id, { limit: PREVIEW_LIMIT }));
}
