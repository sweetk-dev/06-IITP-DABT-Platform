import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { PREVIEW_LIMIT, useDataDetail, useDataPreview } from '../../api/hooks';
import { getDataDetailPath } from '../../routes';
import { formatDisplayDate } from '../../utils/format';
import { getCharts, getFigures, type Chart } from '../../utils/preview';

/** 홈에서 먼저 보여 주는 통계: 민간기업 장애인고용 현황 */
const FEATURED_DATA_ID = 18;
const FEATURED_ITEM = '고용률';

/** 자료가 해마다 바뀌므로 값에서 확인되는 만큼만 말한다 */
function describe({ bars, dimension }: Chart, total: string): { title: string[]; text: string } {
  const [low, next] = [...bars].sort((a, b) => a.value - b.value);
  const all = `민간기업 전체로는 직원 100명 중 ${total}명`;
  if (low.value === next?.value) return { title: ['장애인 고용률은', `${dimension}마다 다릅니다`], text: `${all}입니다.` };
  return { title: ['장애인 고용률은', `${low.name} 회사가`, '가장 낮습니다'], text: `${all}, ${low.name} 회사는 ${low.value.toFixed(1)}명입니다.` };
}

function DotChart({ chart }: { chart: Chart }) {
  const values = chart.bars.map((bar) => bar.value);
  const [max, lowest] = [Math.max(...values), Math.min(...values)];
  // 값 글자가 들어갈 자리를 오른쪽에 남긴다
  const at = (value: number) => `calc((100% - 84px) * ${value / (max || 1)})`;
  return (
    <figure className="dots">
      <figcaption>{chart.dimension}별 장애인 {chart.item}, {chart.year}년 ({chart.unit})</figcaption>
      <ul>
        {chart.bars.map((bar) => (
          <li key={bar.name}>
            <span>{bar.name}</span>
            <span className="dots-line">
              <i style={{ width: at(bar.value) }} />
              <span className={bar.value === lowest ? 'dot dot--on' : 'dot'} style={{ left: at(bar.value) }} />
              <b style={{ left: at(bar.value) }}>{bar.label}</b>
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/** 자료를 받지 못하면 자리를 비우지 않고 구역을 통째로 뺀다. */
export function HomeFigure() {
  const { data, loading } = useDataDetail(FEATURED_DATA_ID);
  const preview = useDataPreview(FEATURED_DATA_ID);
  // 받는 동안에는 자리를 잡아 두어 아래 구역이 밀리지 않게 한다
  if ((loading && !data) || (preview.loading && !preview.data)) return <div className="size-wait" />;
  if (!data || !preview.data) return null;

  const figure = getFigures(preview.data, preview.data.length).find((item) => item.item === FEATURED_ITEM);
  const chart = getCharts(preview.data, preview.data.length < PREVIEW_LIMIT).find((item) => item.item === FEATURED_ITEM);
  if (!figure || !chart) return null;
  const { title, text } = describe(chart, figure.value);

  return (
    <section className="wrap size" aria-labelledby="home-size">
      <div>
        <h2 id="home-size">{title.map((part) => <Fragment key={part}><span className="keep">{part}</span> </Fragment>)}</h2>
        <p>{text}</p>
        <Link className="btn" to={getDataDetailPath(data.id)}>이 데이터 보기</Link>
      </div>
      <div>
        <DotChart chart={chart} />
        <p className="note">{data.src_org_name}, {formatDisplayDate(data.src_latest_chn_dt)} 갱신</p>
      </div>
    </section>
  );
}
