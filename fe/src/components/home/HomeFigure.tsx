import { Link } from 'react-router-dom';
import { PREVIEW_LIMIT, useDataDetail, useDataPreview } from '../../api/hooks';
import { getDataDetailPath } from '../../routes';
import { formatDisplayDate } from '../../utils/format';
import { getCharts, getFigures } from '../../utils/preview';
import { Bars } from '../data/BarChart';

/** 홈에서 먼저 보여 주는 통계: 민간기업 장애인고용 현황 */
const FEATURED_DATA_ID = 18;
const FEATURED_ITEM = '고용률';

/** 자료를 받지 못하면 자리를 비우지 않고 구역을 통째로 뺀다. */
export function HomeFigure() {
  const { data } = useDataDetail(FEATURED_DATA_ID);
  const preview = useDataPreview(FEATURED_DATA_ID);
  if (!data || !preview.data) return null;

  const figure = getFigures(preview.data, preview.data.length).find((item) => item.item === FEATURED_ITEM);
  const chart = getCharts(preview.data, preview.data.length < PREVIEW_LIMIT).find((item) => item.item === FEATURED_ITEM);
  if (!figure || !chart) return null;

  return (
    <section className="home-section home-figure" aria-labelledby="home-figure">
      <div>
        <h2 id="home-figure" className="section-title">{data.title}</h2>
        <p className="big-number">{figure.value}<small>{figure.unit}</small></p>
        <p className="note">{figure.year}년 전체 {figure.item}</p>
        <Link className="text-link" to={getDataDetailPath(data.id)}>이 데이터 자세히 보기</Link>
      </div>
      <div>
        <p className="figure-caption">{chart.dimension}별 {chart.item} ({chart.unit})</p>
        <Bars chart={chart} />
        <p className="note">{data.src_org_name}, {formatDisplayDate(data.src_latest_chn_dt)} 갱신</p>
      </div>
    </section>
  );
}
