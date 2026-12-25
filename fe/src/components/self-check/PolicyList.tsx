import { Link } from 'react-router-dom';
import { type SelfCheckPolicyItem } from '@iitp-dabt-platform/common';
import { getPolicyPath } from '../../routes';
import { Icon } from '../ui/Icon';
import { getPolicyTarget } from './policyText';

/** 진단 결과에서 먼저 볼 지원 제도 */
export function PolicyList({ policies }: { policies: SelfCheckPolicyItem[] }) {
  return (
    <ul className="picks">
      {policies.map((policy) => (
        <li key={policy.policy_id}>
          <Link to={getPolicyPath(policy.policy_id)}>
            <span>
              <strong>{policy.policy_name.trim()}</strong>
              {[getPolicyTarget(policy) || '담당 기관에 확인', policy.region?.trim()].filter(Boolean).join(', ')}
            </span>
            <Icon name="right" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
