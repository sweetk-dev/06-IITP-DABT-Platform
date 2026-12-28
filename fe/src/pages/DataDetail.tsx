import { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CRISIS_HELPLINE_CONSTANTS,
  DATA_TYPE_CONSTANTS,
  THEME_CONSTANTS,
  needsCrisisHelpline,
  parseKeywords,
  type ThemeCode
} from '@iitp-dabt-platform/common';
import { PREVIEW_LIMIT, useDataDetail, useDataPreview } from '../api/hooks';
import { BarChart } from '../components/data/BarChart';
import { Layout } from '../components/layout/Layout';
import { ErrorState } from '../components/ui/ErrorState';
import { Icon } from '../components/ui/Icon';
import { Loading } from '../components/ui/Spinner';
import { EXTERNAL_LINKS, ROUTE_PATHS, getDataListPath } from '../routes';
import { formatDataFormat, formatDisplayDate } from '../utils/format';
import { formatCell, getCharts, getColumns, getFigures, getTableColumns, toCsv, type PreviewRow } from '../utils/preview';

function CrisisHelpline() {
  return (
    <aside className="crisis" aria-labelledby="crisis-title">
      <h2 id="crisis-title">{CRISIS_HELPLINE_CONSTANTS.TITLE}</h2>
      <p>{CRISIS_HELPLINE_CONSTANTS.DESCRIPTION}</p>
      <ul>
        {CRISIS_HELPLINE_CONSTANTS.LINES.map((line) => (
          <li key={line.tel}>
            <a href={`tel:${line.tel.replace(/-/g, '')}`}>
              <span>{line.name}</span>
              <span><b>{line.tel}</b> {line.hours}</span>
            </a>
          </li>
        ))}
      </ul>
      <p>{CRISIS_HELPLINE_CONSTANTS.EMERGENCY_NOTE}</p>
    </aside>
  );
}

export function DataDetail() {
  const { id = '' } = useParams<{ id: string }>();
  const dataId = /^\d+$/.test(id) ? Number(id) : 0;
  const detail = useDataDetail(dataId);
  const preview = useDataPreview(dataId);
  const data = detail.data;

  const back = (
    <nav className="crumb" aria-label="현재 위치">
      <ol>
        <li><Link to={ROUTE_PATHS.DATA_LIST}>데이터 찾기</Link></li>
        {data && (
          <li><Link to={getDataListPath({ types: data.data_type })}>{DATA_TYPE_CONSTANTS.DATA_TYPES[data.data_type]?.name}</Link></li>
        )}
      </ol>
    </nav>
  );

  if (!dataId || detail.error) {
    const isMissing = !dataId || detail.errorStatus === 404;
    const title = isMissing ? '데이터를 찾을 수 없습니다.' : '데이터를 불러오지 못했습니다.';
    return (
      <Layout pageTitle={title}>
        <div className="wrap">
          {back}
          <h1 className="title">{title}</h1>
          <p className="lead" role="alert">
            {isMissing ? '주소가 바뀌었거나 삭제된 데이터입니다.' : '잠시 뒤 다시 시도해 주세요.'}
          </p>
          <div className="after">
            {!isMissing && <button type="button" className="btn btn--main" onClick={detail.refetch}>다시 시도</button>}
            <Link className={isMissing ? 'btn btn--main' : 'btn'} to={ROUTE_PATHS.DATA_LIST}>데이터 목록으로</Link>
          </div>
        </div>
      </Layout>
    );
  }

  if (!data) {
    return <Layout pageTitle="데이터 상세"><div className="wrap">{back}<Loading /></div></Layout>;
  }

  const isBasic = data.data_type === 'basic';
  const rows: PreviewRow[] = Array.isArray(preview.data) ? (preview.data as PreviewRow[]) : [];
  const tableColumns = getTableColumns(rows, isBasic);
  const figures = isBasic ? getFigures(rows) : [];
  const charts = isBasic ? getCharts(rows, rows.length < PREVIEW_LIMIT) : [];
  const updatedAt = formatDisplayDate(data.src_latest_chn_dt);
  const keywords = parseKeywords(data.data_keywords);

  const download = () => {
    const url = URL.createObjectURL(new Blob([toCsv(getColumns(rows, isBasic), rows)], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${data.title.replace(/[\\/:*?"<>|]/g, ' ').trim()}.csv`;
    link.click();
    // 바로 지우면 파일 이름이 빠진 채 저장되는 브라우저가 있다
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const info: Array<[label: string, value: ReactNode]> = [
    ['제공 기관', data.src_org_name || '-'],
    ['이용 범위', data.data_usage_scope || '-'],
    ['유형', DATA_TYPE_CONSTANTS.DATA_TYPES[data.data_type]?.name ?? data.data_type],
    ['주제', THEME_CONSTANTS.THEMES[data.self_rlty_type as ThemeCode]?.name ?? '-'],
    ['형식', formatDataFormat(data.data_format)],
    ['키워드', keywords.length ? keywords.join(', ') : '-'],
    ['갱신일', updatedAt],
    ['등록일', formatDisplayDate(data.sys_data_reg_dt)]
  ];

  return (
    <Layout pageTitle={data.title}>
      <div className="wrap">
        {back}
        <div className="detail-head">
          <div>
            <h1 className="title">{data.title}</h1>
            {data.data_desc && <p className="lead">{data.data_desc}</p>}
          </div>
          <div className="detail-act">
            {rows.length > 0 && (
              <button type="button" className="btn btn--main" onClick={download}>표 내려받기 (CSV)<Icon name="down" size={22} /></button>
            )}
            {EXTERNAL_LINKS.openApiCenter && (
              <a className="btn" href={EXTERNAL_LINKS.openApiCenter} target="_blank" rel="noopener noreferrer">
                개발자센터에서 전체 받기<span className="sr-only"> (새 창)</span><Icon name="external" size={22} />
              </a>
            )}
          </div>
        </div>

        {needsCrisisHelpline(data.sys_tbl_id) && <CrisisHelpline />}

        {charts.length > 0 && <BarChart key={data.id} charts={charts} figures={getFigures(rows, Infinity)} source={`${data.src_org_name}, ${updatedAt} 갱신`} />}
      </div>

      {figures.length > 0 && (
        <div className="figures">
          <dl className="wrap" aria-label="핵심 수치">
            {figures.map((figure) => (
              <div key={figure.item}>
                <dt>{figure.year}년 {figure.item}</dt>
                <dd>{figure.value}<small>{figure.unit}</small></dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <div className="wrap">
        {data.visual_url && charts.length === 0 && (
          <section className="block" aria-labelledby="visual-title">
            <div className="block-head">
              <div>
                <h2 id="visual-title" className="section-title">그래프로 보기</h2>
                {data.data_type === 'poi' && (
                  <p className="note">여러 이동 데이터를 합친 그래프입니다. 아래 표와 숫자가 다를 수 있습니다.</p>
                )}
              </div>
              <a className="text-link" href={data.visual_url} target="_blank" rel="noopener noreferrer">큰 화면으로 보기 (새 창)</a>
            </div>
            <iframe className="frame" src={data.visual_url} title={`${data.title} 그래프`} loading="lazy" referrerPolicy="no-referrer" allowFullScreen />
          </section>
        )}

        <div className="folds">
          <details open={charts.length === 0}>
            <summary><h2>표로 보기</h2>{rows.length > 0 && <span>{rows.length}행{rows.length >= PREVIEW_LIMIT && ', 전체 자료가 아닐 수 있습니다'}</span>}<Icon name="chevron" size={28} /></summary>
            {data.visual_url && charts.length > 0 && (
              <a className="text-link" href={data.visual_url} target="_blank" rel="noopener noreferrer">분석 화면 열기 (새 창)</a>
            )}
            {preview.loading ? (
              <Loading>표를 불러오는 중입니다.</Loading>
            ) : preview.error && preview.errorStatus !== 404 ? (
              <ErrorState message="표를 불러오지 못했습니다." onRetry={preview.refetch} />
            ) : rows.length === 0 ? (
              <p className="state">미리 볼 수 있는 행이 없습니다. 아래 자료 정보에서 제공 기관을 확인해 주세요.</p>
            ) : (
              <>
                {tableColumns.length > 3 && <p className="table-hint">표를 옆으로 밀면 나머지 칸이 보입니다.</p>}
                <div className="table-box" tabIndex={0} role="region" aria-label={`${data.title} 미리보기 표`}>
                  <table className="table">
                    <caption className="sr-only">{data.title} {rows.length}행</caption>
                    <thead>
                      <tr>{tableColumns.map((column) => <th key={column.key} scope="col" className={column.isNumber ? 'right' : undefined}>{column.label}</th>)}</tr>
                    </thead>
                    <tbody>
                      {rows.map((row, i) => (
                        <tr key={i}>
                          {tableColumns.map((column) => (
                            <td key={column.key} className={column.isNumber ? 'right' : undefined}>{formatCell(column, row[column.key])}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </details>
          <details open={rows.length === 0}>
            <summary><h2>자료 정보</h2><span>{data.src_org_name}, {updatedAt} 갱신</span><Icon name="chevron" size={28} /></summary>
            <dl className="info">
              {info.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
          </details>
        </div>
      </div>
    </Layout>
  );
}
