import { Link } from 'react-router-dom';
import { PREVIEW_LIMIT, useDataDetail, useDataPreview } from '../../api/hooks';
import { getDataDetailPath } from '../../routes';
import { formatDisplayDate } from '../../utils/format';
import { getCharts, getFigures, type Chart } from '../../utils/preview';
import { Icon } from '../ui/Icon';

/** 홈에서 먼저 보여 주는 통계: 민간기업 장애인고용 현황 */
const FEATURED_DATA_ID = 18;
const FEATURED_ITEM = '고용률';
const PEOPLE = 100;

const BODY = 'M5 17h16a4 4 0 0 1 4 4v14h-4v20H5V35H1V21a4 4 0 0 1 4-4z';

/** 100명 가운데 몇 명인지 칠한 사람 그림. 바로 옆 문장이 같은 내용을 말한다. */
function People({ rate }: { rate: number }) {
  return (
    <div className="people" aria-hidden="true">
      {Array.from({ length: PEOPLE }, (_, i) => {
        const filled = Math.min(1, Math.max(0, rate - i));
        return (
          <svg key={i} viewBox="0 0 26 56">
            <g className={filled === 1 ? 'on' : undefined}><circle cx="13" cy="7.5" r="6.5" /><path d={BODY} /></g>
            {filled > 0 && filled < 1 && <rect className="on" x="5" y={55 - 54 * filled} width="16" height={54 * filled} />}
          </svg>
        );
      })}
    </div>
  );
}

/** 자료가 해마다 바뀌므로 값에서 확인되는 만큼만 말한다 */
function describe({ bars, dimension }: Chart): { title: string[]; text: string } {
  const [first, ...rest] = bars;
  const last = rest.pop();
  const sorted = [...bars].sort((a, b) => a.value - b.value);
  if (!last || rest.length === 0 || sorted[0] !== first || sorted[0].value === sorted[1].value) {
    const [low, high] = [sorted[0], sorted[sorted.length - 1]];
    return { title: ['장애인 고용률은', `${dimension}마다 다릅니다`], text: `가장 낮은 곳은 ${low.name} ${low.label}%, 가장 높은 곳은 ${high.name} ${high.label}%입니다.` };
  }
  const isLastLower = rest.every((bar) => bar.value > last.value);
  return {
    title: ['작은 회사일수록', '장애인 고용률이 낮다?'],
    text: `${first.name} 기업은 ${first.label}%로 가장 낮습니다.${isLastLower ? ` 하지만 ${last.name} 기업도 ${last.label}%로 중간 규모 기업보다 낮습니다.` : ''}`
  };
}

function DotChart({ chart }: { chart: Chart }) {
  const max = Math.max(...chart.bars.map((bar) => bar.value));
  const lowest = Math.min(...chart.bars.map((bar) => bar.value));
  const step = max > 4 ? Math.ceil(max / 2) : 2;
  // 값 글자가 들어갈 자리를 오른쪽에 남긴다
  const at = (value: number) => `${(value / (step * 2)) * 84}%`;
  return (
    <figure className="dots">
      <figcaption>{chart.dimension}별 장애인 {chart.item}, {chart.year}년 ({chart.unit})</figcaption>
      <ul>
        {chart.bars.map((bar) => (
          <li key={bar.name}>
            <span>{bar.name}</span>
            <span className="dots-line">
              <span className={bar.value === lowest ? 'dot dot--on' : 'dot'} style={{ left: at(bar.value) }} />
              <b style={{ left: at(bar.value) }}>{bar.label}</b>
            </span>
          </li>
        ))}
      </ul>
      <p className="dots-axis" aria-hidden="true">{[0, step, step * 2].map((value) => <span key={value} style={{ left: at(value) }}>{value}</span>)}</p>
    </figure>
  );
}

/** 자료를 받지 못하면 자리를 비우지 않고 구역을 통째로 뺀다. */
export function HomeFigure() {
  const { data } = useDataDetail(FEATURED_DATA_ID);
  const preview = useDataPreview(FEATURED_DATA_ID);
  if (!data || !preview.data) return null;

  const figure = getFigures(preview.data, preview.data.length).find((item) => item.item === FEATURED_ITEM);
  const chart = getCharts(preview.data, preview.data.length < PREVIEW_LIMIT).find((item) => item.item === FEATURED_ITEM);
  if (!figure || !chart) return null;
  const { title, text } = describe(chart);

  return (
    <>
      <section className="rate" aria-labelledby="home-rate">
        <div className="wrap rate-in">
          <div>
            <h2 id="home-rate">민간기업 직원 100명 중 <span className="keep">장애인 직원은 <em>{figure.value}명</em></span></h2>
            <p className="note">{figure.year}년 민간기업 장애인 고용률 {figure.value}{figure.unit}</p>
          </div>
          <People rate={Number(figure.value)} />
        </div>
      </section>
      <section className="wrap size" aria-labelledby="home-size">
        <div>
          <h2 id="home-size" className="big-title">{title[0]}<br />{title[1]}</h2>
          <p>{text}</p>
          <Link className="btn btn--main" to={getDataDetailPath(data.id)}>이 데이터 보기<Icon name="right" size={22} /></Link>
        </div>
        <div>
          <DotChart chart={chart} />
          <p className="note">{data.src_org_name}, {formatDisplayDate(data.src_latest_chn_dt)} 갱신</p>
        </div>
      </section>
    </>
  );
}
