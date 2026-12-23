import { selfCheckService } from '../services';
import { useQuery } from './useQuery';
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

export function usePolicies(params: SelfCheckPoliciesQuery | null) {
  return useQuery(params && JSON.stringify(params), () => selfCheckService.getPolicies(params!), true);
}

export function useProviders(params: SelfCheckProvidersQuery | null) {
  return useQuery(params && JSON.stringify(params), () => selfCheckService.getProviders(params!), true);
}

export function useFacilities(params: SelfCheckFacilitiesQuery | null) {
  return useQuery(params && JSON.stringify(params), () => selfCheckService.getFacilities(params!), true);
}
