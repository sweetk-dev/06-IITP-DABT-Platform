// 데이터별 차트 주소 (v1.5.0)
const mockEnv = { VISUAL_TOOL_BASE_URL: 'https://example.com/dashboard/' };
jest.mock('../env', () => ({ env: mockEnv }));
import { buildVisualUrl } from '../visualDashboards';

describe('buildVisualUrl', () => {
  afterEach(() => { mockEnv.VISUAL_TOOL_BASE_URL = 'https://example.com/dashboard/'; });

  it('전용 대시보드가 있으면 그 주소를 만든다', () => {
    expect(buildVisualUrl('emp_dis_jobseeker_status')).toBe('https://example.com/dashboard/7be2fc5e-6a3a-46b7-95f1-19c7a440eff6');
  });

  it('전용 대시보드가 없으면 주소를 만들지 않는다', () => {
    expect(buildVisualUrl('emp_dis_regional_status')).toBeUndefined();
    expect(buildVisualUrl('')).toBeUndefined();
    expect(buildVisualUrl(null)).toBeUndefined();
  });

  it('기능이 꺼져 있으면 주소를 만들지 않는다', () => {
    mockEnv.VISUAL_TOOL_BASE_URL = 'off';
    expect(buildVisualUrl('emp_dis_jobseeker_status')).toBeUndefined();
  });
});
