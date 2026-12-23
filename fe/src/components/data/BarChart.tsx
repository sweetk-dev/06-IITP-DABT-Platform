import { useState } from 'react';
import type { Chart } from '../../utils/preview';

/** 막대 목록. 가장 큰 값이 줄의 끝에 닿는다. */
export function Bars({ chart }: { chart: Chart }) {
  const max = Math.max(...chart.bars.map((bar) => bar.value));
  return (
    <ul className="bars">
      {chart.bars.map((bar) => (
        <li key={bar.name} className="bar">
          <span className="bar-name">{bar.name}</span>
          <span className="bar-track">
            <span className="bar-fill" style={{ width: `calc((100% - 120px) * ${max ? bar.value / max : 0})` }} />
            <span className="bar-value">{bar.label}<span className="sr-only">{chart.unit}</span></span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function BarChart({ charts, source }: { charts: Chart[]; source: string }) {
  const [index, setIndex] = useState(0);
  const chart = charts[index] ?? charts[0];

  return (
    <section className="block" aria-labelledby="chart-title">
      <div className="block-head">
        <div>
          <h2 id="chart-title" className="section-title">
            {chart.year}년 {chart.dimension ? `${chart.dimension}별 ` : ''}{chart.item}
          </h2>
          {chart.unit && <p className="note">단위: {chart.unit}</p>}
        </div>
        {charts.length > 1 && (
          <label className="field-inline">
            항목
            <select className="select" value={index} onChange={(e) => setIndex(Number(e.target.value))}>
              {charts.map((option, i) => <option key={`${option.item}-${option.unit}`} value={i}>{option.item}{option.unit && ` (${option.unit})`}</option>)}
            </select>
          </label>
        )}
      </div>
      <Bars chart={chart} />
      <p className="note result-note">{source}. 아래 표에 불러온 자료로 그렸습니다.</p>
    </section>
  );
}
