// 자가진단 API 서비스 - common 패키지의 모든 API 타입 활용
import { apiClient } from '../client';
import { 
  FULL_API_URLS,
  SelfCheckRecommendationsQuery,
  SelfCheckPolicyItem,
  SelfCheckPoliciesQuery,
  SelfCheckPoliciesRes,
  SelfCheckProvidersQuery,
  SelfCheckProvidersRes,
  SelfCheckFacilitiesQuery,
  SelfCheckFacilitiesRes
} from '@iitp-dabt-platform/common';

// 오류는 데이터를 쓰는 구역 안에서 안내한다
const SILENT = { silent: true };

export class SelfCheckService {
  /**
   * 추천 정책 리스트 조회
   */
  async getRecommendations(query: SelfCheckRecommendationsQuery): Promise<SelfCheckPolicyItem[]> {
    return apiClient.get(`GET ${FULL_API_URLS.SELF_CHK.RECOMMENDATIONS}`, { query }, SILENT);
  }

  /**
   * 자립 지원 정책 리스트 조회
   */
  async getPolicies(query: SelfCheckPoliciesQuery = {}): Promise<SelfCheckPoliciesRes> {
    return apiClient.get(`GET ${FULL_API_URLS.SELF_CHK.POLICIES}`, { query }, SILENT);
  }

  /**
   * 자립 지원 기관 리스트 조회
   */
  async getProviders(query: SelfCheckProvidersQuery = {}): Promise<SelfCheckProvidersRes> {
    return apiClient.get(`GET ${FULL_API_URLS.SELF_CHK.PROVIDERS}`, { query }, SILENT);
  }

  /**
   * 자립 지원 시설 리스트 조회
   */
  async getFacilities(query: SelfCheckFacilitiesQuery = {}): Promise<SelfCheckFacilitiesRes> {
    return apiClient.get(`GET ${FULL_API_URLS.SELF_CHK.FACILITIES}`, { query }, SILENT);
  }
}

// ============================================================================
// 전역 서비스 인스턴스
// ============================================================================

export const selfCheckService = new SelfCheckService();
