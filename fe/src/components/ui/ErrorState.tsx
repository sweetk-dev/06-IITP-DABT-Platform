interface ErrorStateProps {
  message: string;
  description?: string;
  onRetry?: () => void;
  retryText?: string;
}

/** 불러오지 못한 구역에만 놓는 오류 안내 */
export function ErrorState({ message, description, onRetry, retryText = '다시 불러오기' }: ErrorStateProps) {
  return (
    <div className="state state--error" role="alert">
      <p>{message}</p>
      {description && <p>{description}</p>}
      {onRetry && <button type="button" className="btn btn--small" onClick={onRetry}>{retryText}</button>}
    </div>
  );
}
