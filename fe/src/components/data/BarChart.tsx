import { useState } from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import type { Chart, Figure } from '../../utils/preview';

/** 세로 막대로 세울 수 있는 최대 개수. 넘으면 이름이 겹쳐 가로 막대로 눕힌다. */
const MAX_COLUMNS = 7;

/** 가로 막대. 가장 큰 값이 줄의 끝에 닿는다. */
function Bars({ chart, max }: { chart: Chart; max: number }) {
  return (
    <ul className="bars">
      {chart.bars.map((bar) => (
        <li key={bar.name} className={bar.value === max ? 'bar bar--top' : 'bar'}>
          <span className="bar-name">{bar.name}</span>
          <span className="bar-track">
            <span className="bar-fill" style={{ width: `calc((100% - 120px) * ${max ? bar.value / max : 0})` }} />
            <span className="bar-value">{bar.label}<small>{chart.unit}</small></span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** 세로 막대. 전체 값이 있으면 막대 위에 선을 긋는다. */
function Columns({ chart, max, total }: { chart: Chart; max: number; total?: number }) {
  const totalColumn = total === undefined ? -1 : getTotalColumn(chart, max, total);
  return (
    <ul className="cols">
      {chart.bars.map((bar, i) => (
        <li key={bar.name} className={bar.value === max ? 'col col--top' : 'col'}>
          <span className="col-area">
            <b>{bar.label}<small>{chart.unit}</small></b>
            <span className="col-fill" style={{ height: `${max ? (bar.value / max) * 80 : 0}%` }} />
            {total !== undefined && total <= max && (
              <span className="col-total" style={{ bottom: `${(total / max) * 80}%` }}>
                {i === totalColumn && <span>전체 {total}{chart.unit}</span>}
              </span>
            )}
          </span>
          <span className="col-name">{bar.name}</span>
        </li>
      ))}
    </ul>
  );
}

/** 전체 선의 이름은 막대가 가장 낮은 칸에 적는다. 선과 막대가 가까우면 숫자와 겹치므로 적지 않는다. */
function getTotalColumn(chart: Chart, max: number, total: number): number {
  const values = chart.bars.map((bar) => bar.value);
  const low = Math.min(...values);
  return (total - low) / max > 0.15 ? values.indexOf(low) : -1;
}

export function BarChart({ charts, figures, source }: { charts: Chart[]; figures: Figure[]; source: string }) {
  const [index, setIndex] = useState(0);
  const isWide = useMediaQuery('(min-width: 768px)');
  const chart = charts[index] ?? charts[0];
  const max = Math.max(...chart.bars.map((bar) => bar.value));
  const tops = chart.bars.filter((bar) => bar.value === max);
  // 비율만 전체와 견줄 수 있다. 인원과 건수는 전체가 늘 더 크다.
  const total = chart.unit === '%' ? Number(figures.find((figure) => figure.item === chart.item && figure.unit === '%')?.value ?? NaN) : NaN;

  return (
    <section className="chart" aria-labelledby="chart-title">
      <h2 id="chart-title">{chart.year}년 {chart.dimension ? `${chart.dimension}별 ` : ''}{chart.item}</h2>
      {tops.length === 1 && <p>가장 큰 값은 {tops[0].name} <b>{tops[0].label}{chart.unit}</b>{Number.isFinite(total) && `, 전체는 ${total}${chart.unit}`}입니다.</p>}
      {charts.length > 1 && (
        <div className="chips" role="group" aria-label="그래프 항목">
          {charts.map((option, i) => (
            <button key={`${option.item}-${option.unit}`} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>
              {option.item}{charts.some((other, j) => j !== i && other.item === option.item) && ` (${option.unit})`}
            </button>
          ))}
        </div>
      )}
      {isWide && chart.bars.length <= MAX_COLUMNS
        ? <Columns chart={chart} max={max} total={Number.isFinite(total) ? total : undefined} />
        : <Bars chart={chart} max={max} />}
      <p className="note">{source}</p>
    </section>
  );
}
