import { getFieldName, isHiddenField } from './fieldNames';
import { formatPreviewNumber } from './format';

/** 데이터 미리보기 한 행. 기초(통계) 데이터만 아래 열 구성을 따른다. */
export type PreviewRow = Record<string, unknown>;

const BASIC_COLUMNS: ReadonlyArray<[key: string, label: string]> = [
  ['prdDe', '연도'],
  ['c1ObjNm', '분류 1'],
  ['c1Nm', '분류 1 항목'],
  ['c2ObjNm', '분류 2'],
  ['c2Nm', '분류 2 항목'],
  ['c3ObjNm', '분류 3'],
  ['c3Nm', '분류 3 항목'],
  ['itmNm', '데이터 항목'],
  ['data', '값'],
  ['unitNm', '단위'],
  ['lstChnDe', '갱신일']
];
const DIMENSIONS = [['c1Nm', 'c1ObjNm'], ['c2Nm', 'c2ObjNm'], ['c3Nm', 'c3ObjNm']] as const;
const TOTAL_NAMES = new Set(['합계', '전체', '계', '총계', '소계']);
const MAX_FIGURES = 3;
const MAX_BARS = 10;

/** 연도, 날짜, 코드처럼 숫자로 다듬으면 안 되는 열 */
const RAW_VALUE_KEY = /(prdde|lstchnde|year|yr|date|_dt$|dt$|de$|id$|_id|code|cd$|_no$|zip|tel|phone|fax)/i;

const text = (value: unknown) => String(value ?? '').trim();

export interface PreviewColumn {
  key: string;
  label: string;
  isNumber: boolean;
}

export function getColumns(rows: PreviewRow[], isBasic: boolean): PreviewColumn[] {
  const keys = Object.keys(rows[0] ?? {});
  if (!isBasic || !keys.includes('data')) return keys.map((key) => ({ key, label: key, isNumber: false }));
  // 분류를 쓰지 않는 자료는 '분류 2', '분류 3' 열이 통째로 비어 있다
  return BASIC_COLUMNS.filter(([key]) => rows.some((row) => text(row[key]) !== '')).map(([key, label]) => ({ key, label, isNumber: key === 'data' }));
}

/** 화면에 그릴 표의 열. 내려받는 파일은 원래 열을 모두 담고, 화면에서는 읽을 거리가 있는 열만 보인다. */
export function getTableColumns(rows: PreviewRow[], isBasic: boolean): PreviewColumn[] {
  const columns = getColumns(rows, isBasic).filter(({ key }) => rows.some((row) => text(row[key]) !== ''));
  if (!columns.some((column) => column.isNumber)) {
    const named = columns.filter(({ key }) => !isHiddenField(key)).map((column) => ({ ...column, label: getFieldName(column.key) }));
    return named.length > 0 ? named : columns;
  }

  /** 모든 행의 값이 같으면 그 값 */
  const only = (key: string) => {
    const values = new Set(rows.map((row) => text(row[key])));
    return values.size === 1 ? text(rows[0][key]) : '';
  };
  // '장애유형별'이 줄마다 되풀이되지 않게 열 이름으로 올린다
  const labels: Record<string, string> = {};
  const lifted = new Set<string>(['lstChnDe']);
  for (const [name, objectName] of DIMENSIONS) {
    const label = only(objectName).replace(/별$/, '');
    if (!label) continue;
    labels[name] = label;
    lifted.add(objectName);
  }
  const unit = only('unitNm');
  const item = only('itmNm');
  if (unit) lifted.add('unitNm');
  if (item) lifted.add('itmNm');
  labels.data = `${item || '값'}${unit && ` (${unit})`}`;
  return columns.filter(({ key }) => !lifted.has(key)).map((column) => ({ ...column, label: labels[column.key] ?? column.label }));
}

export function formatCell(column: PreviewColumn, value: unknown): string {
  if (value === null || value === undefined || value === '') return '-';
  if (/_yn$/i.test(column.key)) return value === 'Y' ? '있음' : value === 'N' ? '없음' : String(value);
  if (typeof value === 'boolean') return value ? '제공' : '-';
  if (RAW_VALUE_KEY.test(column.key)) return String(value);
  return formatPreviewNumber(value, column.isNumber);
}

const isTotal = (value: unknown) => text(value) === '' || TOTAL_NAMES.has(text(value));

function getLatestRows(rows: PreviewRow[]): { year: string; rows: PreviewRow[] } | null {
  const years = rows.map((row) => text(row.prdDe)).filter((year) => /^\d{4}$/.test(year)).sort();
  const year = years[years.length - 1];
  return year ? { year, rows: rows.filter((row) => text(row.prdDe) === year && text(row.data) !== '') } : null;
}

export interface Figure {
  year: string;
  item: string;
  value: string;
  unit: string;
}

/** 원자료에 실제로 있는 합계 행만 쓴다. 여러 행을 더하거나 평균 내지 않는다. */
export function getFigures(rows: PreviewRow[], limit = MAX_FIGURES): Figure[] {
  const latest = getLatestRows(rows);
  if (!latest) return [];
  const figures = new Map<string, Figure>();
  for (const row of latest.rows) {
    const item = text(row.itmNm);
    if (!item || figures.has(item) || !DIMENSIONS.every(([name]) => isTotal(row[name]))) continue;
    // 전체 대비 비율의 합계는 언제나 100이라 알려 주는 것이 없다
    if (text(row.unitNm) === '%' && Number(row.data) === 100) continue;
    figures.set(item, { year: latest.year, item, value: formatPreviewNumber(row.data, true), unit: text(row.unitNm) });
  }
  return Array.from(figures.values()).slice(0, limit);
}

export interface Chart {
  year: string;
  item: string;
  unit: string;
  dimension: string;
  bars: Array<{ name: string; value: number; label: string }>;
}

type Bar = Chart['bars'][number];

/** 이름이 '100~299인', '30대'처럼 구간이면 작은 구간부터, 아니면 큰 값부터 */
function sortBars(bars: Bar[]): Bar[] {
  const start = (bar: Bar) => Number.parseInt(bar.name.replace(/,/g, ''), 10) - (/미만/.test(bar.name) ? 0.5 : 0);
  const isRange = bars.every((bar) => Number.isFinite(start(bar)));
  return [...bars].sort((a, b) => (isRange ? start(a) - start(b) : b.value - a.value));
}

/**
 * 가장 최근 연도의 값을 항목별 막대로 나눈다.
 * 행을 일부만 받았으면 빠진 막대가 생길 수 있어 그리지 않는다.
 */
export function getCharts(rows: PreviewRow[], isComplete: boolean): Chart[] {
  const latest = isComplete ? getLatestRows(rows) : null;
  if (!latest) return [];
  const charts: Chart[] = [];
  const items = Array.from(new Set(latest.rows.map((row) => `${text(row.itmNm)}\u0000${text(row.unitNm)}`)));

  for (const key of items) {
    const [item, unit] = key.split('\u0000');
    const itemRows = latest.rows.filter((row) => text(row.itmNm) === item && text(row.unitNm) === unit);
    for (const [name, objectName] of DIMENSIONS) {
      const others = DIMENSIONS.filter(([other]) => other !== name);
      const parts = itemRows.filter((row) => !isTotal(row[name]) && others.every(([other]) => isTotal(row[other])));
      const names = new Set(parts.map((row) => text(row[name])));
      if (parts.length < 2 || parts.length > MAX_BARS || names.size !== parts.length) continue;
      const bars = parts.map((row) => ({ name: text(row[name]), value: Number(row.data), label: formatPreviewNumber(row.data, true) }));
      if (bars.some((bar) => !Number.isFinite(bar.value) || bar.value < 0) || bars.every((bar) => bar.value === 0)) continue;
      charts.push({ year: latest.year, item, unit, dimension: text(parts[0][objectName]).replace(/별$/, ''), bars: sortBars(bars) });
      break;
    }
  }
  // 규모가 달라도 견줄 수 있는 비율을 먼저 보인다
  return charts.sort((a, b) => Number(b.unit === '%') - Number(a.unit === '%'));
}

/** 받은 행을 CSV 로 만든다. 맨 앞 BOM 은 엑셀에서 한글이 깨지지 않게 한다. */
export function toCsv(columns: PreviewColumn[], rows: PreviewRow[]): string {
  const cell = (value: unknown) => {
    const raw = value === null || value === undefined ? '' : String(value);
    // 표 프로그램이 수식으로 실행하지 않게 한다
    const safe = /^[=+@\t\r]/.test(raw) || (/^-/.test(raw) && !/^-?\d+(\.\d+)?$/.test(raw)) ? `'${raw}` : raw;
    return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const lines = [columns.map((column) => cell(column.label)), ...rows.map((row) => columns.map((column) => cell(row[column.key])))];
  return `\uFEFF${lines.map((line) => line.join(',')).join('\r\n')}`;
}
