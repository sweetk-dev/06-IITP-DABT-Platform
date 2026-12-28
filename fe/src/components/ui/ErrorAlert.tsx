import { ErrorAlertState } from '../../api/errorHandler';

interface ErrorAlertProps {
  error: ErrorAlertState | null;
  onClose: () => void;
}

/** 화면이 따로 안내하지 않는 오류를 아래쪽에 알린다 */
export function ErrorAlert({ error, onClose }: ErrorAlertProps) {
  if (!error?.isOpen) return null;
  return (
    <div className="toast" role="alert">
      <div>
        <strong>{error.title}</strong>
        <p>{error.message}</p>
      </div>
      <button type="button" onClick={onClose}>닫기</button>
    </div>
  );
}
