const PATHS = {
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.7-1.8L20 20',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  right: 'M5 12h14m-6-6 6 6-6 6',
  left: 'M19 12H5m6-6-6 6 6 6',
  external: 'M9 6h9v9M18 6 6 18',
  down: 'M12 4v11m-5-5 5 5 5-5M5 20h14',
  check: 'M5 12.5 10 17.5 19.5 7'
} as const;

interface IconProps {
  name: keyof typeof PATHS;
  size?: number;
}

/** 뜻은 옆 글자나 aria-label 로 전하므로 화면낭독기는 건너뛴다 */
export function Icon({ name, size = 24 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}
