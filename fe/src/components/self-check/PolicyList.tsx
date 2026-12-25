import { Link } from 'react-router-dom';
import { type SelfCheckPolicyItem } from '@iitp-dabt-platform/common';
import { getPolicyPath } from '../../routes';
import { Icon } from '../ui/Icon';
import { getPolicyTarget } from './policyText';

/** 진단 결과에서 먼저 볼 지원 제도 */
export function PolicyList({ policies }: { policies: SelfCheckPolicyItem[] }) {
  return (
    <ul className="picks">
      {policies.map((policy) => {
        const body = (
          <span>
            <strong>{policy.policy_name.trim()}</strong>
            {[policy.region?.trim(), getPolicyTarget(policy) || '담당 기관에 확인'].filter(Boolean).join(', ')}
          </span>
        );
        return (
          <li key={policy.policy_id}>
            {policy.link
              ? <a href={policy.link} target="_blank" rel="noopener noreferrer">{body}<span className="sr-only"> (새 창)</span><Icon name="right" /></a>
              : <Link to={getPolicyPath(policy.policy_id)}>{body}<Icon name="right" /></Link>}
          </li>
        );
      })}
    </ul>
  );
}
