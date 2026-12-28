export function Loading({ children = '불러오는 중입니다.' }: { children?: string }) {
  return <p className="loading" role="status">{children}</p>;
}
