const PATHS = {
  search: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.7-1.8L20 20',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6 6 18',
  right: 'M5 12h14m-6-6 6 6-6 6',
  left: 'M19 12H5m6-6-6 6 6 6',
  external: 'M9 6h9v9M18 6 6 18',
  down: 'M12 4v11m-5-5 5 5 5-5M5 20h14',
  chevron: 'm6 9 6 6 6-6',
  mic: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3ZM5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3',
  phone: 'M5 4h4l1.5 4.5L8 10.5a12 12 0 0 0 5.5 5.5l2-2.5L20 15v4a1.5 1.5 0 0 1-1.5 1.5C10.5 20.5 3.5 13.5 3.5 5.5A1.5 1.5 0 0 1 5 4Z',
  print: 'M7 9V4h10v5M7 18H4.5v-7.5h15V18H17M7 14.5h10V20H7Z',
  again: 'M4.5 12a7.5 7.5 0 1 0 2.300-5.400M4.5 4v4h4',
  check: 'M5 12.5 10 17.5 19.5 7'
} as const;

interface IconProps {
  name: keyof typeof PATHS;
  size?: number;
}

/** 뜻은 옆 글자나 aria-label 로 전하므로 화면낭독기는 건너뛴다 */
export function Icon({ name, size = 24 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}
