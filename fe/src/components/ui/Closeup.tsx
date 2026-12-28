import { publicAsset } from '../../utils/publicAsset';

/** 그림 원본의 크기 */
const FIGURES = {
  'walk-a': [1087, 574],
  'walk-b-pair': [523, 574],
  'walk-b-walker': [378, 574]
} as const;

interface CloseupProps {
  name: keyof typeof FIGURES;
  /** 꼭 보여야 하는 부분: 그림 안의 x, y, 너비, 높이 */
  view: string;
  /** 칸이 남을 때 붙일 쪽 (preserveAspectRatio) */
  align?: string;
}

/** 인물 그림의 한 부분을 크게 보여 준다. 칸보다 큰 나머지는 바깥 구역에서 잘린다. */
export function Closeup({ name, view, align = 'xMidYMax' }: CloseupProps) {
  const [width, height] = FIGURES[name];
  return (
    <svg className="closeup" viewBox={view} preserveAspectRatio={`${align} meet`} aria-hidden="true" focusable="false">
      <image href={publicAsset(`/${name}.svg`)} width={width} height={height} />
    </svg>
  );
}
