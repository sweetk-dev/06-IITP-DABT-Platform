import { ReactNode } from 'react';
import { publicAsset } from '../../utils/publicAsset';

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <img src={publicAsset('/walk-b-walker.png')} alt="" width={105} height={160} />
      <div className="empty-text">
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}
