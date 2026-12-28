import { selfCheckService } from '../services';
import { useQuery } from './useQuery';
import { PAGINATION_CONSTANTS } from '@iitp-dabt-platform/common';
import type {
  SelfCheckFacilitiesQuery,
  SelfCheckPoliciesQuery,
  SelfCheckProvidersQuery,
  SelfCheckRecommendationsQuery
} from '@iitp-dabt-platform/common';

/** 조건이 null 인 훅은 조회하지 않는다 */
export function useRecommendations(params: SelfCheckRecommendationsQuery | null) {
  return useQuery(params && JSON.stringify(params), () => selfCheckService.getRecommendations(params!));
}

/** 지원 제도는 수가 많지 않아 한 번에 받아 화면에서 묶고 거른다 */
export const ALL_POLICIES = { page: PAGINATION_CONSTANTS.DEFAULT_PAGE, pageSize: PAGINATION_CONSTANTS.MAX_PAGE_SIZE };

export function usePolicies(params: SelfCheckPoliciesQuery | null) {
  return useQuery(params && JSON.stringify(params), () => selfCheckService.getPolicies(params!), true);
}

export function useProviders(params: SelfCheckProvidersQuery | null) {
  return useQuery(params && JSON.stringify(params), () => selfCheckService.getProviders(params!), true);
}

export function useFacilities(params: SelfCheckFacilitiesQuery | null) {
  return useQuery(params && JSON.stringify(params), () => selfCheckService.getFacilities(params!), true);
}
