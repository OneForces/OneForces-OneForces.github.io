/*
 * VKR GOST Checker 3.0.0 — standalone browser library
 * ГОСТ 7.32-2017 Web Component. No server, no Docker, no local imports.
 */
(function () {
  'use strict';

/* ===== src/styles.js ===== */
const componentStyles = `
:host {
  display: block;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  color: #0f172a;
  --brand: #315bff;
  --danger: #be123c;
  --error: #ea580c;
  --warn: #b45309;
  --info: #2563eb;
  --border: #e2e8f0;
  --muted: #64748b;
}
* { box-sizing: border-box; }
.shell { max-width: 1040px; margin: 0 auto; padding: 18px; }
.shell.compact { max-width: 980px; }
.panel {
  border: 1px solid var(--border);
  border-radius: 22px;
  background: #fff;
  padding: 16px;
  box-shadow: 0 12px 34px rgba(15,23,42,.06);
}
.checker-panel { display: grid; gap: 12px; }
.drop {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 150px;
  border: 1.5px dashed #94a3b8;
  border-radius: 18px;
  background: #f8fafc;
  text-align: center;
  padding: 20px;
  transition: .16s ease;
}
.drop.drag { border-color: var(--brand); background: #eef3ff; }
.drop input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
.drop strong { display:block; font-size: 17px; margin-bottom: 5px; }
.drop span { color: var(--muted); font-size: 13px; }
.actions { display: flex; flex-wrap: wrap; gap: 10px; }
button { appearance: none; border: 0; border-radius: 13px; padding: 11px 15px; font: inherit; font-weight: 800; cursor: pointer; transition: .16s ease; }
button.primary { background: var(--brand); color: #fff; box-shadow: 0 10px 22px rgba(49,91,255,.20); }
button.secondary { background: #eef2f7; color: #0f172a; }
button.ghost { background: #fff; color: #334155; border: 1px solid var(--border); }
button:hover { transform: translateY(-1px); }
button:disabled { opacity: .55; cursor: not-allowed; transform: none; box-shadow: none; }
.status { color: var(--muted); font-size: 13px; line-height: 1.45; }
.status.error { color: var(--danger); }
.loader { display: inline-block; width: 14px; height: 14px; border: 2px solid #c7d2fe; border-top-color: var(--brand); border-radius: 50%; animation: spin .8s linear infinite; vertical-align: -2px; margin-right: 7px; }
@keyframes spin { to { transform: rotate(360deg); } }
.results { margin-top: 16px; display: none; }
.results.visible { display: block; }
.summary { display: grid; grid-template-columns: 1.15fr repeat(4, minmax(110px, 1fr)); gap: 10px; margin-bottom: 12px; }
.score-card, .stat { background: #fff; border: 1px solid var(--border); border-radius: 18px; padding: 14px; box-shadow: 0 8px 24px rgba(15,23,42,.045); }
.score-card { display:flex; justify-content:space-between; gap: 16px; align-items:center; }
.score { font-size: 42px; line-height: 1; font-weight: 900; letter-spacing: -.05em; color: var(--brand); }
.stat small, .score-card small { display:block; color: var(--muted); font-size: 12px; margin-bottom: 5px; }
.stat b { font-size: 23px; }
.toolbar { display:flex; gap: 10px; flex-wrap: wrap; align-items:center; justify-content:space-between; margin: 14px 0 10px; }
.filters { display:flex; gap: 8px; flex-wrap: wrap; }
.filter { border:1px solid var(--border); background:#fff; color:#475569; padding: 8px 11px; border-radius: 999px; font-size: 13px; }
.filter.active { border-color: var(--brand); color: var(--brand); background: #eef3ff; }
.issue-list { display:grid; gap: 10px; }
.issue { border: 1px solid var(--border); border-left: 6px solid #94a3b8; background: #fff; border-radius: 16px; padding: 14px 15px; box-shadow: 0 7px 22px rgba(15,23,42,.04); }
.issue.critical { border-left-color: var(--danger); }
.issue.error { border-left-color: var(--error); }
.issue.warning { border-left-color: var(--warn); }
.issue.info { border-left-color: var(--info); }
.issue-head { display:flex; justify-content:space-between; gap: 14px; align-items:flex-start; }
.issue-title { font-weight: 900; line-height: 1.35; }
.issue-meta { color: var(--muted); font-size: 12px; margin-top: 4px; }
.code { white-space: nowrap; color:#64748b; font: 12px/1.5 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; background:#f8fafc; border:1px solid #e2e8f0; border-radius: 999px; padding: 4px 8px; }
.excerpt { margin-top: 10px; padding: 10px 12px; background:#f8fafc; border-radius: 12px; color:#334155; font-size: 13px; line-height:1.45; }
.rec { margin-top: 8px; color:#1d4ed8; font-size: 13px; line-height:1.45; }
.empty { background:#fff; border:1px solid var(--border); border-radius: 18px; padding: 18px; color:#475569; }
.warnings { margin-top: 10px; padding: 11px; background:#fff7ed; color:#9a3412; border:1px solid #fed7aa; border-radius: 14px; font-size: 13px; line-height: 1.45; }
.privacy { padding: 11px 12px; background:#f8fafc; color:#475569; border:1px solid var(--border); border-radius: 14px; font-size: 13px; line-height: 1.45; }
.privacy b { color:#0f172a; }
@media (max-width: 900px) { .summary { grid-template-columns: 1fr; } }
`;

/* ===== src/report-export.js ===== */
const LEVEL_LABELS = {
  critical: 'Критичные нарушения',
  error: 'Ошибки',
  warning: 'Предупреждения',
  info: 'Информация',
};

const PRIVACY_DISCLAIMER = 'Проверка выполняется полностью в браузере. Документы и результаты проверки никуда не отправляются, не собираются, не сохраняются на сервере и не передаются третьим лицам. После закрытия страницы данные остаются только на вашем устройстве.';

function downloadJson(report, fileName = 'gost-report.json') {
  const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json;charset=utf-8' });
  downloadBlob(blob, fileName);
}

function downloadHtmlReport(report, meta = {}, fileName = 'gost-report.html') {
  const html = buildHtmlReport(report, meta);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  downloadBlob(blob, fileName);
}

function printReport(report, meta = {}) {
  const popup = window.open('', '_blank', 'noopener,noreferrer,width=1000,height=800');
  if (!popup) {
    throw new Error('Браузер заблокировал окно печати. Разрешите всплывающие окна или скачайте HTML-отчёт.');
  }
  popup.document.open();
  popup.document.write(buildHtmlReport(report, meta, { autoPrint: true }));
  popup.document.close();
}

function safeReportFileName(original = 'document', suffix = 'отчет') {
  const base = String(original || 'document')
    .replace(/\.[^.]+$/, '')
    .replace(/[\\/:*?"<>|]+/g, '_')
    .replace(/\s+/g, '_')
    .slice(0, 90) || 'document';
  return `${base}_${suffix}`;
}

function buildHtmlReport(report, meta = {}, opts = {}) {
  const visibleIssues = (report.issues || []).filter((item) => item.level !== 'info');
  const counters = report.stats?.issue_counters || {};
  const groups = groupByLevel(visibleIssues);
  const generated = report.generated_at ? new Date(report.generated_at).toLocaleString('ru-RU') : new Date().toLocaleString('ru-RU');
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Отчёт проверки ВКР по ГОСТ 7.32-2017</title>
<style>
  :root { color-scheme: light; font-family: Inter, system-ui, -apple-system, Segoe UI, Arial, sans-serif; }
  body { margin: 0; background: #f5f7fb; color: #101828; }
  .page { max-width: 980px; margin: 0 auto; padding: 32px 22px 48px; }
  .hero { display:flex; justify-content:space-between; gap:24px; padding:28px; border:1px solid #e5e7eb; border-radius:28px; background: linear-gradient(135deg,#fff,#eef3ff); box-shadow: 0 18px 50px rgba(15,23,42,.08); }
  h1 { margin:0 0 8px; font-size:30px; letter-spacing:-.04em; }
  h2 { margin:28px 0 12px; font-size:20px; }
  .muted { color:#667085; }
  .score { text-align:right; font-size:48px; font-weight:800; color:#315bff; }
  .grid { display:grid; grid-template-columns: repeat(4,minmax(0,1fr)); gap:12px; margin:18px 0; }
  .stat { background:#fff; border:1px solid #e5e7eb; border-radius:18px; padding:14px; }
  .stat b { display:block; font-size:22px; margin-top:4px; }
  .privacy { margin:14px 0 0; padding:12px 14px; background:#f8fafc; color:#475569; border:1px solid #e5e7eb; border-radius:16px; line-height:1.45; }
  .issue { background:#fff; border:1px solid #e5e7eb; border-left:6px solid #94a3b8; border-radius:18px; padding:16px 18px; margin:10px 0; break-inside: avoid; }
  .critical { border-left-color:#be123c; } .error { border-left-color:#ea580c; } .warning { border-left-color:#b45309; }
  .issue-head { display:flex; justify-content:space-between; gap:16px; align-items:flex-start; }
  .code { color:#64748b; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size:12px; }
  .excerpt { margin:10px 0 0; padding:10px 12px; background:#f8fafc; border-radius:12px; color:#334155; }
  .rec { margin:8px 0 0; color:#155eef; }
  @media print { body { background:#fff; } .page { padding:0; } .hero,.stat,.issue { box-shadow:none; } .no-print { display:none; } }
</style>
</head>
<body>
<div class="page">
  <div class="hero">
    <div>
      <h1>Отчёт проверки ВКР по ГОСТ 7.32-2017</h1>
      <div class="muted">Файл: ${esc(meta.fileName || report.file_name || 'документ')}</div>
      ${meta.reviewerName ? `<div class="muted">Проверяющий: ${esc(meta.reviewerName)}</div>` : ''}
      <div class="muted">Сформировано: ${esc(generated)}</div>
    </div>
  </div>
  <div class="privacy"><b>Конфиденциальность:</b> ${esc(PRIVACY_DISCLAIMER)}</div>
  <div class="grid">
    <div class="stat">Критичные<b>${counters.critical || 0}</b></div>
    <div class="stat">Ошибки<b>${counters.error || 0}</b></div>
    <div class="stat">Предупреждения<b>${counters.warning || 0}</b></div>
    <div class="stat">Всего найдено<b>${visibleIssues.length}</b></div>
  </div>
  ${visibleIssues.length ? Object.entries(groups).map(([level, issues]) => issues.length ? `
    <h2>${LEVEL_LABELS[level] || level}</h2>
    ${issues.map((item, idx) => issueHtml(item, idx + 1)).join('')}` : '').join('') : '<div class="issue"><b>Ошибки не обнаружены.</b></div>'}
</div>
${opts.autoPrint ? '<script>window.addEventListener("load", () => setTimeout(() => window.print(), 250));<\/script>' : ''}
</body>
</html>`;
}

function issueHtml(item, index) {
  return `<article class="issue ${esc(item.level)}">
    <div class="issue-head">
      <div><b>${index}. ${esc(item.message || '')}</b><div class="muted">${esc(item.location || '')}</div></div>
      <div class="code">${esc(item.code || '')}</div>
    </div>
    ${item.excerpt ? `<div class="excerpt">${esc(item.excerpt)}</div>` : ''}
    ${item.recommendation ? `<div class="rec"><b>Как исправить:</b> ${esc(item.recommendation)}</div>` : ''}
    ${item.gost_ref ? `<div class="muted">${esc(item.gost_ref)}</div>` : ''}
  </article>`;
}

function groupByLevel(issues) {
  return {
    critical: issues.filter((i) => i.level === 'critical'),
    error: issues.filter((i) => i.level === 'error'),
    warning: issues.filter((i) => i.level === 'warning'),
    info: issues.filter((i) => i.level === 'info'),
  };
}

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
}

/* ===== src/gost-rules.js ===== */
const LEVEL_WEIGHTS = { critical: 10, error: 5, warning: 1.5, info: 0 };
const EXPECTED_MARGINS = { left: 3, right: 1.5, top: 2, bottom: 2 };
const REQUIRED_HEADINGS = ['СОДЕРЖАНИЕ', 'ВВЕДЕНИЕ', 'ЗАКЛЮЧЕНИЕ', 'СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ'];
const ABSTRACT_HEADINGS = ['РЕФЕРАТ', 'АННОТАЦИЯ'];

const GOST_732_2017_VKR_PROFILE = Object.freeze({
  name: 'ГОСТ 7.32-2017 — проверка ВКР',
  requiredHeadings: REQUIRED_HEADINGS,
  abstractHeadings: ABSTRACT_HEADINGS,
  page: { format: 'A4', marginsCm: EXPECTED_MARGINS },
  typography: { font: 'Times New Roman', sizePt: 14, lineSpacing: 1.5, firstLineIndentCm: 1.25 },
});

const CONTENT_START_HEADINGS = new Set(['СОДЕРЖАНИЕ', 'ОГЛАВЛЕНИЕ', 'ВВЕДЕНИЕ']);
const BIB_HEADINGS = ['СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ', 'СПИСОК ЛИТЕРАТУРЫ', 'БИБЛИОГРАФИЧЕСКИЙ СПИСОК'];
const STRUCTURAL_HEADINGS = new Set([...REQUIRED_HEADINGS, ...ABSTRACT_HEADINGS, 'ПРИЛОЖЕНИЯ']);

const REFERENCE_INLINE_RE = /\[(\d+(?:\s*[,;–—-]\s*\d+)*)\]/g;
const BIB_ENTRY_RE = /^\s*(\d+)\s*[.)]\s+\S+/;
const BIB_NUMBER_ONLY_RE = /^\s*(\d+)\s*[.)]\s*$/;
const OBJECT_NUMBER_PATTERN = '[А-ЯA-Z]?\\.?\\d+(?:\\.\\d+)*';
const DASH_PATTERN = '[—–—−⎯-]';
const FIGURE_CAPTION_RE = new RegExp(`Рисунок\\s+(${OBJECT_NUMBER_PATTERN})\\s+${DASH_PATTERN}\\s+(.+)`, 'i');
const TABLE_CAPTION_RE = new RegExp(`Таблица\\s+(${OBJECT_NUMBER_PATTERN})\\s+${DASH_PATTERN}\\s+(.+)`, 'i');
const LISTING_CAPTION_RE = new RegExp(`Листинг\\s+(${OBJECT_NUMBER_PATTERN})\\s+${DASH_PATTERN}\\s+(.+)`, 'i');
const FIGURE_REF_RE = new RegExp(`(?:рис\\.|рисунок|рисунк(?:ах|ами|е|а|у|и|ов|ом)?)\\s+(${OBJECT_NUMBER_PATTERN})(?:\\s*(?:[,;]|\\bи\\b|\\bили\\b|${DASH_PATTERN})\\s*(${OBJECT_NUMBER_PATTERN}|\\d+))?`, 'gi');
const TABLE_REF_RE = new RegExp(`(?:табл\\.|таблиц(?:ах|ами|е|а|у|ы|ей|ой)?)\\s+(${OBJECT_NUMBER_PATTERN})(?:\\s*(?:[,;]|\\bи\\b|\\bили\\b|${DASH_PATTERN})\\s*(${OBJECT_NUMBER_PATTERN}|\\d+))?`, 'gi');
const LISTING_REF_RE = new RegExp(`листинг(?:ах|ами|е|а|у|и|ов|ом)?\\s+(${OBJECT_NUMBER_PATTERN})(?:\\s*(?:[,;]|\\bи\\b|\\bили\\b|${DASH_PATTERN})\\s*(${OBJECT_NUMBER_PATTERN}|\\d+))?`, 'gi');
const FORMULA_LINE_RE = /\(([А-ЯA-Z]\.\d+(?:\.\d+)?|\d+(?:\.\d+)+)\)\s*$/;
const FORMULA_REF_RE = /(?:формул(?:е|ы|у|ой|ами|ах)?\s*)\(([А-ЯA-Z]\.\d+(?:\.\d+)?|\d+(?:\.\d+)+)\)|\(([А-ЯA-Z]\.\d+(?:\.\d+)?|\d+(?:\.\d+)+)\)/gi;
const MATH_OPERATOR_RE = /[=+*/×÷]|\b(?:log|ln|sin|cos|tg|sqrt|min|max)\b/i;
const NUMBERED_HEADING_RE = /^\s*(\d+(?:\.\d+)*)(?:\s+|(?=[А-ЯЁA-Z]))(.+?)\s*$/;
const MEASUREMENT_AFTER_NUMBER_RE = /^\s*\d+(?:[,.]\d+)?\s*(?:ГБ|МБ|КБ|ТБ|GB|MB|KB|TB|%|мс|ms|с|сек\.?|мин\.?|руб\.?|₽|шт\.?)\b/i;
const APPENDIX_RE = /^\s*ПРИЛОЖЕНИЕ\s+([А-ЯA-Z])\s*$/i;
const UDK_RE = /^\s*УДК\b/i;
const CONTINUATION_LINE_RE = /^\s*(Продолжение|Окончание)\s+(листинга|таблицы)\s+([А-ЯA-Z]?\.?\d+(?:\.\d+)?)\s*\.?\s*$/i;
const AUTHOR_MARK_RE = /\(\s*Разработано\s+автором\s*\)/i;
const AUTHOR_MARK_EXACT_RE = /\(\s*Разработано\s+автором\s*\)/;
const AUTHOR_BRACKETS_RE = /\[\s*Разработано\s+автором\s*\]/i;
const SOURCE_REF_RE = /\[\s*\d+[^\]]*\]/;
const CAPTION_SOURCE_ONLY_RE = /^\s*(?:\[\s*\d+[^\]]*\]|\(\s*Разработано\s+автором\s*\)|\[\s*Разработано\s+автором\s*\])\s*\.?\s*$/i;
const CODE_KEYWORD_RE = /^\s*(?:public|private|protected|static|final|class|interface|enum|extends|implements|package|import|from|using|namespace|def|return|if|else|elif|for|while|try|catch|except|async|await|function|const|let|var|new|this|SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|FROM|WHERE|JOIN|GROUP\s+BY|ORDER\s+BY)\b/i;
const CODE_SYMBOL_RE = /[{};]|==|!=|<=|>=|&&|\|\||=>|->|:=|<\/?[A-Za-z][^>]*>|[()\[\]]/;
const YAML_KEY_RE = /^\s*[A-Za-z_][A-Za-z0-9_-]*\s*:\s*(?:$|[\w"'\[\]{])/;

function runCheck(doc) {
  const normalized = normalizeDocument(doc);
  const issues = runAllRules(normalized);
  const stats = {
    file_type: normalized.fileType,
    pages: normalized.pageCount || null,
    paragraphs: normalized.paragraphs.length,
    words: normalized.wordsCount || countWords(normalized.text),
    tables: normalized.tablesCount || 0,
    images: normalized.imagesCount || 0,
    can_check_layout: Boolean(normalized.canCheckLayout),
    issue_counters: issueCounters(issues),
    document_warnings: normalized.warnings || [],
    ...documentScopeStats(normalized),
  };
  return {
    stats,
    issues,
    profile_name: GOST_732_2017_VKR_PROFILE.name,
    generated_at: new Date().toISOString(),
  };
}

function runAllRules(doc) {
  return [
    ...checkPdfLimitations(doc),
    ...checkPageLayout(doc),
    ...checkTypography(doc),
    ...checkRequiredHeadings(doc),
    ...checkHeadingFormat(doc),
    ...checkTableOfContents(doc),
    ...checkAbstract(doc),
    ...checkReferences(doc),
    ...checkFiguresAndTables(doc),
    ...checkFormulas(doc),
    ...checkContinuationLines(doc),
    ...checkAppendices(doc),
  ];
}

function createTextDocument(text, opts = {}) {
  const paragraphs = String(text || '').split(/\r?\n/).map((line, index) => ({
    index,
    text: line,
    styleName: '',
    alignment: null,
    fontNames: [],
    fontSizesPt: [],
    bold: null,
    italic: null,
    firstLineIndentCm: null,
    lineSpacing: null,
    spaceBeforePt: null,
    spaceAfterPt: null,
    pageNumber: null,
    estimatedPageNumber: null,
    numberingId: null,
    numberingLevel: null,
    numberingFormat: '',
    listLabel: '',
    listNumber: null,
    sectionIndex: null,
    inTable: false,
  }));
  return normalizeDocument({
    fileName: opts.fileName || 'text.txt',
    fileType: opts.fileType || 'txt',
    text,
    paragraphs,
    sections: opts.sections || [],
    pageCount: opts.pageCount || null,
    tablesCount: opts.tablesCount || 0,
    imagesCount: opts.imagesCount || 0,
    wordsCount: opts.wordsCount || countWords(text),
    canCheckLayout: Boolean(opts.canCheckLayout),
    warnings: opts.warnings || [],
  });
}

function normalizeDocument(doc) {
  const paragraphs = (doc.paragraphs || []).map((p, index) => ({
    index: Number.isInteger(p.index) ? p.index : index,
    text: String(p.text || ''),
    styleName: p.styleName || p.style_name || '',
    alignment: p.alignment || null,
    fontNames: Array.isArray(p.fontNames) ? p.fontNames : (p.font_names || []),
    fontSizesPt: Array.isArray(p.fontSizesPt) ? p.fontSizesPt : (p.font_sizes_pt || []),
    bold: p.bold ?? null,
    italic: p.italic ?? null,
    firstLineIndentCm: numOrNull(p.firstLineIndentCm ?? p.first_line_indent_cm),
    lineSpacing: numOrNull(p.lineSpacing ?? p.line_spacing),
    spaceBeforePt: numOrNull(p.spaceBeforePt ?? p.space_before_pt),
    spaceAfterPt: numOrNull(p.spaceAfterPt ?? p.space_after_pt),
    pageNumber: p.pageNumber || p.page_number || null,
    estimatedPageNumber: p.estimatedPageNumber || p.estimated_page_number || null,
    numberingId: p.numberingId || p.numbering_id || null,
    numberingLevel: p.numberingLevel ?? p.numbering_level ?? null,
    numberingFormat: p.numberingFormat || p.numbering_format || '',
    listLabel: p.listLabel || p.list_label || '',
    listNumber: p.listNumber ?? p.list_number ?? null,
    sectionIndex: p.sectionIndex ?? p.section_index ?? null,
    inTable: Boolean(p.inTable ?? p.in_table),
  }));
  const text = doc.text || paragraphs.map((p) => p.text).join('\n');
  return {
    fileName: doc.fileName || doc.file_name || doc.path || 'document',
    fileType: doc.fileType || doc.file_type || 'unknown',
    text,
    paragraphs,
    sections: doc.sections || [],
    pageCount: doc.pageCount || doc.page_count || null,
    tablesCount: doc.tablesCount ?? doc.tables_count ?? 0,
    imagesCount: doc.imagesCount ?? doc.images_count ?? 0,
    wordsCount: doc.wordsCount || doc.words_count || countWords(text),
    canCheckLayout: Boolean(doc.canCheckLayout ?? doc.can_check_layout),
    warnings: doc.warnings || [],
  };
}

function checkPdfLimitations(doc) {
  if (doc.fileType !== 'pdf') return [];
  return [issue({
    level: 'info',
    code: 'PDF_LIMITED_LAYOUT_CHECK',
    message: 'PDF проверяется по тексту. Точные поля, стили Word, отступы и интервалы доступны только для DOCX.',
    recommendation: 'Для полной проверки оформления загрузите исходный файл .docx.',
  })];
}

function checkPageLayout(doc) {
  if (!doc.canCheckLayout || !doc.sections?.length) return [];
  const issues = [];
  const mainStart = analysisStartIndex(doc);
  const usedSectionIndexes = new Set(doc.paragraphs.map((p) => p.sectionIndex).filter((v) => v != null));
  const sectionsToCheck = doc.sections
    .map((section, idx) => ({ section, idx: section.index || idx + 1 }))
    .filter(({ idx }) => usedSectionIndexes.size === 0 || usedSectionIndexes.has(idx))
    .filter(({ idx }) => !sectionIsFrontMatter(doc, idx, mainStart));

  for (const { section, idx } of sectionsToCheck) {
    const anchor = sectionAnchorParagraph(doc, idx) || doc.paragraphs[mainStart] || doc.paragraphs[0];
    const loc = `секция Word №${idx}${anchor ? `, ${paragraphLocation(anchor)}` : ''}`;
    const excerpt = anchor ? paragraphExcerpt(anchor) : '';
    const checks = [
      ['PAGE_SIZE', 'Формат страницы должен быть A4: 21 × 29,7 см.', section.pageWidthCm, 21, 0.25, 'Проверьте размер страницы: A4.'],
      ['PAGE_SIZE', 'Формат страницы должен быть A4: 21 × 29,7 см.', section.pageHeightCm, 29.7, 0.35, 'Проверьте размер страницы: A4.'],
      ['LEFT_MARGIN', 'Левое поле должно быть 3 см.', section.marginLeftCm, EXPECTED_MARGINS.left, 0.2, 'Установите левое поле 3 см.'],
      ['RIGHT_MARGIN', 'Правое поле должно быть 1,5 см.', section.marginRightCm, EXPECTED_MARGINS.right, 0.2, 'Установите правое поле 1,5 см.'],
      ['TOP_MARGIN', 'Верхнее поле должно быть 2 см.', section.marginTopCm, EXPECTED_MARGINS.top, 0.2, 'Установите верхнее поле 2 см.'],
      ['BOTTOM_MARGIN', 'Нижнее поле должно быть 2 см.', section.marginBottomCm, EXPECTED_MARGINS.bottom, 0.25, 'Установите нижнее поле 2 см.'],
    ];
    for (const [code, message, actual, expected, tolerance, recommendation] of checks) {
      if (actual != null && !approxEqual(actual, expected, tolerance)) {
        issues.push(issue({ level: 'error', code, message: `${message} Сейчас: ${round(actual, 2)} см.`, location: loc, excerpt, recommendation }));
      }
    }
  }
  return issues;
}

function checkTypography(doc) {
  if (!doc.canCheckLayout) return [];
  const issues = [];
  for (const p of plainParagraphs(doc)) {
    const text = p.text.trim();
    if (!text || text.length < 24) continue;
    if (isTocEntryParagraph(doc, p) || isCodeParagraph(p) || isFormulaParagraph(p) || isListingBodyParagraph(doc, p) || isContinuationLine(p) || isCaption(p) || isAppendixTitleParagraph(doc, p) || UDK_RE.test(text)) continue;
    if (isProbableHeading(p)) continue;

    const fontNames = p.fontNames || [];
    const fontSizes = p.fontSizesPt || [];
    if (fontNames.length && !fontNames.some((name) => /times\s+new\s+roman/i.test(name))) {
      issues.push(issueForParagraph({ p, level: 'warning', code: 'FONT_NOT_TNR', message: 'Основной текст должен быть набран Times New Roman.', recommendation: 'Используйте Times New Roman для основного текста.' }));
    }
    if (fontSizes.length && fontSizes.some((size) => size < 13.5)) {
      issues.push(issueForParagraph({ p, level: 'error', code: 'FONT_TOO_SMALL', message: `Размер шрифта основного текста должен быть 14 пт. Найдено: ${fontSizes.join(', ')} пт.`, recommendation: 'Установите размер шрифта 14 пт.' }));
    }
    if (p.firstLineIndentCm != null && !approxEqual(p.firstLineIndentCm, 1.25, 0.18)) {
      issues.push(issueForParagraph({ p, level: 'warning', code: 'BAD_FIRST_LINE_INDENT', message: `Абзацный отступ должен быть 1,25 см. Сейчас: ${round(p.firstLineIndentCm, 2)} см.`, recommendation: 'Установите первую строку: отступ 1,25 см.' }));
    }
    if (p.lineSpacing != null && !approxEqual(p.lineSpacing, 1.5, 0.12)) {
      issues.push(issueForParagraph({ p, level: 'warning', code: 'BAD_LINE_SPACING', message: `Межстрочный интервал основного текста должен быть 1,5. Сейчас: ${round(p.lineSpacing, 2)}.`, recommendation: 'Установите межстрочный интервал 1,5.' }));
    }
    if (p.spaceBeforePt != null && p.spaceBeforePt > 0.5) {
      issues.push(issueForParagraph({ p, level: 'warning', code: 'BAD_SPACE_BEFORE', message: `Перед абзацем не должно быть дополнительного интервала. Сейчас: ${round(p.spaceBeforePt, 1)} пт.`, recommendation: 'Сбросьте интервал перед абзацем до 0 пт.' }));
    }
    if (p.spaceAfterPt != null && p.spaceAfterPt > 0.5) {
      issues.push(issueForParagraph({ p, level: 'warning', code: 'BAD_SPACE_AFTER', message: `После абзаца не должно быть дополнительного интервала. Сейчас: ${round(p.spaceAfterPt, 1)} пт.`, recommendation: 'Сбросьте интервал после абзаца до 0 пт.' }));
    }
  }

  for (const p of doc.paragraphs) {
    if (!isListingBodyParagraph(doc, p)) continue;
    if (p.lineSpacing != null && !approxEqual(p.lineSpacing, 1.0, 0.12)) {
      issues.push(issueForParagraph({ p, level: 'warning', code: 'LISTING_BODY_BAD_LINE_SPACING', message: `Для тела листинга ожидается 1,0. Сейчас: ${round(p.lineSpacing, 2)}.`, recommendation: 'Для строк кода в листингах установите одинарный интервал.' }));
    }
  }
  return issues;
}

function checkRequiredHeadings(doc) {
  const textSet = new Set(doc.paragraphs.map((p) => normalizeHeading(p.text)));
  const issues = REQUIRED_HEADINGS
    .filter((heading) => !textSet.has(heading))
    .map((heading) => issue({
      level: 'critical',
      code: 'MISSING_REQUIRED_HEADING',
      message: `ГОСТ 7.32-2017: не найден обязательный раздел ВКР — ${heading}.`,
      recommendation: 'Добавьте раздел с точным названием или исправьте заголовок раздела.',
      gost_ref: 'ГОСТ 7.32-2017, структурные элементы отчёта',
    }));

  const hasAbstract = ABSTRACT_HEADINGS.some((heading) => textSet.has(heading));
  if (!hasAbstract) {
    issues.push(issue({
      level: 'warning',
      code: 'ABSTRACT_OR_REF_REQUIRED',
      message: 'ГОСТ 7.32-2017: не найден раздел «Реферат» или «Аннотация».',
      recommendation: 'Для ВКР добавьте аннотацию/реферат согласно требованиям вашей кафедры и ГОСТ 7.32-2017.',
      gost_ref: 'ГОСТ 7.32-2017, реферат/аннотация отчёта',
    }));
  }
  return issues;
}

function checkHeadingFormat(doc) {
  const issues = [];
  const tocMap = tocNumberMap(doc);
  const seenNumbers = new Map();
  const sortedNumbers = [];
  const bibBounds = bibliographyBounds(doc);

  for (const p of workParagraphs(doc)) {
    if (p.inTable || isTocEntryParagraph(doc, p) || isInBibliographyByBounds(p, bibBounds) || isCaption(p) || isCodeParagraph(p) || isNumberedMeasurementLine(p.text)) continue;
    if (!isProbableHeading(p)) continue;

    const titleForCaps = headingTitleForCapsCheck(p, tocMap);
    if (titleForCaps && isAllCapsHeadingTitle(titleForCaps) && !STRUCTURAL_HEADINGS.has(normalizeHeading(titleForCaps))) {
      issues.push(issueForParagraph({ p, level: 'warning', code: 'HEADING_ALL_CAPS', message: 'Заголовок раздела набран полностью прописными буквами.', recommendation: 'Оформите заголовки разделов строчными буквами с первой прописной, кроме аббревиатур.' }));
    }

    const number = headingNumberFromTextOrToc(p, tocMap);
    if (!number) continue;
    seenNumbers.set(number, p);
    sortedNumbers.push([number, p]);
    if (number.includes('.')) {
      const parent = number.split('.').slice(0, -1).join('.');
      if (!seenNumbers.has(parent) && !hasNumberAbove(sortedNumbers, parent, p)) {
        issues.push(issueForParagraph({ p, level: 'error', code: 'HEADING_PARENT_MISSING', message: `Подраздел ${number} найден без родительского раздела ${parent}.`, recommendation: 'Проверьте нумерацию заголовков и содержание.' }));
      }
    }
  }

  const perLevel = new Map();
  for (const [number, p] of sortedNumbers) {
    const parts = number.split('.').map((x) => Number.parseInt(x, 10));
    const level = parts.length;
    const key = parts.slice(0, -1).join('.') || 'root';
    const last = perLevel.get(key);
    const current = parts.at(-1);
    if (last != null && current !== last + 1) {
      issues.push(issueForParagraph({ p, level: 'warning', code: 'HEADING_NUMBER_SEQUENCE', message: `Возможен разрыв нумерации заголовков: после ${key === 'root' ? last : `${key}.${last}`} идёт ${number}.`, recommendation: 'Проверьте последовательность номеров разделов.' }));
    }
    perLevel.set(key, current);
  }
  return issues;
}

function checkTableOfContents(doc) {
  const issues = [];
  const tocHeading = findTocHeading(doc);
  if (!tocHeading) {
    return [issue({ level: 'critical', code: 'TOC_MISSING', message: 'Не найден раздел «Содержание».', recommendation: 'Добавьте содержание после титульных материалов.' })];
  }
  const entries = tocEntries(doc);
  for (const p of entries) {
    const key = normalizeTocEntryTitle(p.text);
    if (key === 'СОДЕРЖАНИЕ' || key === 'ОГЛАВЛЕНИЕ') {
      issues.push(issueForParagraph({ p, level: 'error', code: 'TOC_CONTAINS_SELF_REFERENCE', message: 'Содержание не должно включать строку «Содержание».', recommendation: 'Удалите из содержания ссылку на само содержание.' }));
    }
  }
  if (!entries.length) {
    issues.push(issueForParagraph({ p: tocHeading, level: 'warning', code: 'TOC_EMPTY', message: 'Раздел «Содержание» найден, но строки содержания не распознаны.', recommendation: 'Проверьте автоматическое содержание и номера страниц.' }));
  }
  return issues;
}

function checkAbstract(doc) {
  const issues = [];
  const abstract = firstParagraphWith(doc, (p) => ABSTRACT_HEADINGS.includes(normalizeHeading(p.text)));
  if (!abstract) return issues;
  const after = doc.paragraphs.slice(abstract.index + 1, abstract.index + 8).map((p) => p.text.trim()).filter(Boolean).join(' ');
  if (!/ключев(?:ые|ых)\s+слов/i.test(after)) {
    issues.push(issueForParagraph({ p: abstract, level: 'warning', code: 'ABSTRACT_KEYWORDS_MISSING', message: 'ГОСТ 7.32-2017: после аннотации/реферата не найдены ключевые слова.', recommendation: 'Добавьте строку «Ключевые слова: …».' }));
  }
  return issues;
}

function checkReferences(doc) {
  const issues = [];
  const bibParas = bibliographyParagraphs(doc);
  const bibNumbers = new Set();
  let autoBibNumber = 1;
  for (const p of bibParas) {
    const m = p.text.match(BIB_ENTRY_RE) || p.text.match(BIB_NUMBER_ONLY_RE);
    if (m) {
      const n = Number.parseInt(m[1], 10);
      bibNumbers.add(n);
      autoBibNumber = Math.max(autoBibNumber, n + 1);
    } else if (isAutoNumberedParagraph(p)) {
      const labelNumber = integerFromListLabel(p.listLabel);
      if (labelNumber != null) {
        bibNumbers.add(labelNumber);
        autoBibNumber = Math.max(autoBibNumber, labelNumber + 1);
      } else {
        bibNumbers.add(autoBibNumber);
        autoBibNumber += 1;
      }
    } else if (p.text.trim() && !CAPTION_SOURCE_ONLY_RE.test(p.text)) {
      issues.push(issueForParagraph({ p, level: 'warning', code: 'BIBLIOGRAPHY_NOT_NUMBERED', message: 'Источник в списке литературы должен начинаться с номера.', recommendation: 'Оформите список источников нумерованным списком или включите отображение номера в тексте.' }));
    }
  }

  const cited = [];
  const bibBounds = bibliographyBounds(doc);
  for (const p of workParagraphs(doc)) {
    if (isTocEntryParagraph(doc, p) || isInBibliographyByBounds(p, bibBounds) || isCodeParagraph(p) || isListingBodyParagraph(doc, p)) continue;
    const text = p.text || '';
    if (!isCaption(p)) {
      const noSpace = /(?<before>[A-Za-zА-Яа-яЁё0-9»\)\"])(?<ref>\[\s*\d+[^\]]*\])/g;
      for (const match of text.matchAll(noSpace)) {
        issues.push(issueForParagraph({ p, level: 'warning', code: 'BAD_REFERENCE_SPACING_BEFORE', message: 'Перед ссылкой на источник должен быть пробел.', recommendation: 'Напишите пробел перед квадратными скобками: текст [1].' }));
        break;
      }
      const extraSpace = /(?<before>\S)(?<spaces>[ \t\u00a0]{2,})(?<ref>\[\s*\d+[^\]]*\])/g;
      if (extraSpace.test(text)) {
        issues.push(issueForParagraph({ p, level: 'warning', code: 'BAD_REFERENCE_EXTRA_SPACES', message: 'Перед ссылкой на источник найдено несколько пробелов.', recommendation: 'Оставьте один пробел перед ссылкой.' }));
      }
      if (hasBadNumericReferenceSpacing(text)) {
        issues.push(issueForParagraph({ p, level: 'warning', code: 'BAD_REFERENCE_SPACING_INSIDE', message: 'Внутри ссылки на источник лишние пробелы.', recommendation: 'Оформляйте ссылки компактно: [1], [1;2], [1–3].' }));
      }
    }
    for (const n of extractReferenceNumbers(text)) {
      cited.push({ n, p });
    }
  }

  if (!bibParas.length && cited.length) {
    issues.push(issue({ level: 'critical', code: 'BIBLIOGRAPHY_MISSING', message: 'В тексте есть ссылки на источники, но список источников не найден.', recommendation: 'Добавьте раздел «Список использованных источников».' }));
  }

  for (const { n, p } of cited) {
    if (bibNumbers.size && !bibNumbers.has(n)) {
      issues.push(issueForParagraph({ p, level: 'error', code: 'CITED_SOURCE_MISSING_IN_BIB', message: `В тексте есть ссылка [${n}], но источник №${n} не найден в списке.`, recommendation: 'Добавьте источник в список или исправьте номер ссылки.' }));
    }
  }

  const citedSet = new Set(cited.map((x) => x.n));
  for (const n of bibNumbers) {
    if (!citedSet.has(n)) {
      const p = bibParas.find((para) => {
        const m = para.text.match(BIB_ENTRY_RE) || para.text.match(BIB_NUMBER_ONLY_RE);
        return m && Number.parseInt(m[1], 10) === n;
      });
      if (p) issues.push(issueForParagraph({ p, level: 'info', code: 'BIB_SOURCE_NOT_CITED', message: `Источник №${n} есть в списке, но не найден в ссылках по тексту.`, recommendation: 'Проверьте, нужна ли ссылка на этот источник в тексте.' }));
    }
  }

  return dedupeIssues(issues);
}

function checkFiguresAndTables(doc) {
  const issues = [];
  const { figures, tables, listings } = captionMaps(doc);
  const refText = objectReferenceText(doc);
  const figRefs = collectObjectRefs(FIGURE_REF_RE, refText);
  const tableRefs = collectObjectRefs(TABLE_REF_RE, refText);
  const listingRefs = collectObjectRefs(LISTING_REF_RE, refText);

  for (const [number, p] of figures) {
    if (!figRefs.has(number)) {
      issues.push(issueForParagraph({ p, level: 'warning', code: 'FIGURE_WITHOUT_TEXT_REF', message: `Рисунок ${number} есть в подписи, но ссылка на него в тексте не найдена.`, recommendation: `Добавьте ссылку в тексте: «на рисунке ${number}…».` }));
    }
    appendCaptionCommonIssues(issues, doc, p, 'рисунка', number);
  }
  for (const [number, p] of tables) {
    if (!tableRefs.has(number)) {
      issues.push(issueForParagraph({ p, level: 'warning', code: 'TABLE_WITHOUT_TEXT_REF', message: `Таблица ${number} есть в подписи, но ссылка на неё в тексте не найдена.`, recommendation: `Добавьте ссылку в тексте: «в таблице ${number}…».` }));
    }
    appendCaptionCommonIssues(issues, doc, p, 'таблицы', number, { skipSpacing: true });
    appendTableListingCaptionSpacingIssues(issues, p, 'TABLE_CAPTION_BAD_SPACING', 'Подпись таблицы должна быть без абзацного отступа, без интервалов до/после и с одинарным интервалом.');
  }
  for (const [number, p] of listings) {
    if (!listingRefs.has(number) && !number.includes('.')) {
      issues.push(issueForParagraph({ p, level: 'info', code: 'LISTING_WITHOUT_TEXT_REF', message: `Листинг ${number} есть в подписи, но ссылка на него в тексте не найдена.`, recommendation: `При необходимости добавьте ссылку: «в листинге ${number}…».` }));
    }
    if (!AUTHOR_MARK_RE.test(captionFullText(doc, p))) {
      issues.push(issueForParagraph({ p, level: 'warning', code: 'LISTING_CAPTION_MISSING_AUTHOR', message: `В подписи листинга ${number} нет отметки «(Разработано автором)».`, recommendation: 'Для листингов обычно указывают источник/авторство в круглых скобках.' }));
    }
    appendCaptionCommonIssues(issues, doc, p, 'листинга', number, { sourceRequired: false, skipSpacing: true });
    appendTableListingCaptionSpacingIssues(issues, p, 'LISTING_CAPTION_BAD_SPACING', 'Подпись листинга должна быть без абзацного отступа, без интервалов до/после и с одинарным интервалом.');
  }
  return dedupeIssues(issues);
}

function checkFormulas(doc) {
  const issues = [];
  const formulas = [];
  const refs = new Set();
  for (const p of workParagraphs(doc)) {
    const text = p.text || '';
    const formula = formulaNumber(p);
    if (formula) formulas.push([formula, p]);
    for (const match of text.matchAll(FORMULA_REF_RE)) {
      const num = match[1] || match[2];
      if (num && !formula) refs.add(num);
    }
  }
  for (const [num, p] of formulas) {
    if (!refs.has(num) && !isInAppendix(doc, p)) {
      issues.push(issueForParagraph({ p, level: 'warning', code: 'FORMULA_WITHOUT_TEXT_REF', message: `Формула (${num}) не имеет ссылки в тексте.`, recommendation: `Добавьте перед формулой ссылку: «по формуле (${num})…».` }));
    }
  }
  const ordered = formulas.map(([n]) => formulaSequenceKey(n)).filter(Boolean);
  const byPrefix = new Map();
  for (const item of ordered) {
    const key = item.prefix;
    const list = byPrefix.get(key) || [];
    list.push(item.value);
    byPrefix.set(key, list);
  }
  for (const [prefix, values] of byPrefix.entries()) {
    const sorted = [...new Set(values)].sort((a, b) => a - b);
    for (let i = 1; i < sorted.length; i += 1) {
      if (sorted[i] !== sorted[i - 1] + 1) {
        const found = formulas.find(([n]) => formulaSequenceKey(n)?.prefix === prefix && formulaSequenceKey(n)?.value === sorted[i]);
        if (found) issues.push(issueForParagraph({ p: found[1], level: 'warning', code: 'FORMULA_NUMBER_SEQUENCE', message: `В нумерации формул возможен пропуск: после ${prefix}.${sorted[i - 1]} идёт ${prefix}.${sorted[i]}.`, recommendation: 'Проверьте последовательность нумерации формул.' }));
      }
    }
  }
  return issues;
}

function checkContinuationLines(doc) {
  if (!doc.canCheckLayout) return [];
  const issues = [];
  for (const p of doc.paragraphs) {
    if (!isContinuationLine(p)) continue;
    if (p.lineSpacing != null && !approxEqual(p.lineSpacing, 1.0, 0.12)) {
      issues.push(issueForParagraph({ p, level: 'warning', code: 'BAD_CONTINUATION_LINE_SPACING', message: 'Строки «Продолжение/Окончание таблицы или листинга» должны иметь одинарный интервал.', recommendation: 'Установите межстрочный интервал 1,0.' }));
    }
    if (p.firstLineIndentCm != null && Math.abs(p.firstLineIndentCm) > 0.15) {
      issues.push(issueForParagraph({ p, level: 'warning', code: 'BAD_CONTINUATION_LINE_INDENT', message: 'Строки продолжения таблиц/листингов не должны иметь абзацный отступ.', recommendation: 'Уберите отступ первой строки.' }));
    }
  }
  return issues;
}

function checkAppendices(doc) {
  const issues = [];
  const refsText = analysisText(doc);
  for (const p of doc.paragraphs) {
    const m = p.text.match(APPENDIX_RE);
    if (!m) continue;
    const letter = m[1].toUpperCase();
    const hasRef = new RegExp(`приложени[еяиюемх]*\\s+${letter}\\b`, 'i').test(refsText.replace(p.text, ''));
    const hasTitle = hasTwoLineAppendixTitle(doc, p);
    if (!hasRef && !hasTitle) {
      issues.push(issueForParagraph({ p, level: 'info', code: 'APPENDIX_WITHOUT_REF', message: `Приложение ${letter} найдено, но ссылка на него в тексте не обнаружена.`, recommendation: `Добавьте ссылку в основном тексте: «см. приложение ${letter}».` }));
    }
  }
  return issues;
}

function documentScopeStats(doc) {
  return {
    ignored_title_page_paragraphs: analysisStartIndex(doc),
    ignored_udk_paragraphs: doc.paragraphs.filter((p) => UDK_RE.test(p.text)).length,
  };
}

function calculateScore(issues) {
  let score = 100;
  for (const item of issues) score -= LEVEL_WEIGHTS[item.level] ?? 1;
  return round(Math.max(0, Math.min(100, score)), 2);
}

function issueCounters(issues) {
  const out = { critical: 0, error: 0, warning: 0, info: 0, total: issues.length };
  for (const item of issues) if (item.level in out) out[item.level] += 1;
  return out;
}

function analysisStartIndex(doc) {
  const idx = doc.paragraphs.findIndex((p) => CONTENT_START_HEADINGS.has(normalizeHeading(p.text)));
  return idx >= 0 ? idx : 0;
}

function analysisText(doc) {
  return doc.paragraphs.slice(analysisStartIndex(doc)).map((p) => p.text).join('\n');
}

function objectReferenceText(doc) {
  const bibBounds = bibliographyBounds(doc);
  return workParagraphs(doc)
    .filter((p) => !isCaption(p) && !isContinuationLine(p) && !isInBibliographyByBounds(p, bibBounds))
    .map((p) => p.text)
    .join('\n');
}

function workParagraphs(doc) {
  return doc.paragraphs.slice(analysisStartIndex(doc));
}

function plainParagraphs(doc) {
  return workParagraphs(doc).filter((p) => p.text.trim() && !p.inTable);
}

function checkPdfLimitationsText() {}

function sectionIsFrontMatter(doc, sectionIdx, mainStart) {
  const paras = doc.paragraphs.filter((p) => p.sectionIndex === sectionIdx);
  if (!paras.length) return false;
  return Math.max(...paras.map((p) => p.index)) < mainStart;
}

function sectionAnchorParagraph(doc, sectionIdx) {
  return doc.paragraphs.find((p) => p.sectionIndex === sectionIdx && p.text.trim());
}

function isCaption(p) {
  return FIGURE_CAPTION_RE.test(p.text) || TABLE_CAPTION_RE.test(p.text) || LISTING_CAPTION_RE.test(p.text);
}

function isTocEntryParagraph(doc, p) {
  const toc = findTocHeading(doc);
  if (!toc || p.index <= toc.index) return false;
  const nextRealIntro = doc.paragraphs.find((para) => para.index > toc.index && normalizeHeading(para.text) === 'ВВЕДЕНИЕ' && !looksLikeTocEntry(para.text));
  const endIndex = nextRealIntro ? nextRealIntro.index : toc.index + 120;
  return p.index < endIndex && (looksLikeTocEntry(p.text) || /toc/i.test(p.styleName || ''));
}

function isAutoNumberedParagraph(p) {
  return p.numberingId != null || p.listNumber != null || Boolean(p.listLabel) || /list|спис/i.test(p.styleName || '');
}

function integerFromListLabel(label) {
  const match = String(label || '').match(/^\s*(\d+)(?:[.)]|\s|$)/);
  if (!match) return null;
  const n = Number.parseInt(match[1], 10);
  return Number.isFinite(n) ? n : null;
}

function isFormulaParagraph(p) {
  const text = p.text || '';
  return MATH_OPERATOR_RE.test(text) && (FORMULA_LINE_RE.test(text) || /^[А-ЯA-Zа-яa-z0-9_]+\s*[=×*+\/-]/.test(text));
}

function hasBadNumericReferenceSpacing(text) {
  for (const match of String(text || '').matchAll(/\[[^\]]*\d[^\]]*\]/g)) {
    const value = match[0];
    if (!/^\[\s*\d[\d\s,;–—-]*\s*\]$/.test(value)) continue;
    if (/^\[\s+\d/.test(value) || /\d\s+[,;–—-]/.test(value) || /[,;–—-]\s+\d/.test(value)) return true;
  }
  return false;
}

function looksLikeCodeLine(text) {
  const value = text || '';
  if (CODE_KEYWORD_RE.test(value) || YAML_KEY_RE.test(value)) return true;
  if (CODE_SYMBOL_RE.test(value) && /[A-Za-z_]/.test(value)) return true;
  return false;
}

function isCodeParagraph(p) {
  if ((p.fontNames || []).some((name) => /courier|consolas|mono|menlo|monaco/i.test(name))) return true;
  return looksLikeCodeLine(p.text);
}

function isListingBodyParagraph(doc, paragraph) {
  const prev = previousNonEmptyParagraph(doc, paragraph);
  if (!prev) return false;
  if (LISTING_CAPTION_RE.test(prev.text)) return true;
  return isCodeParagraph(paragraph) && /листинг/i.test(doc.paragraphs.slice(Math.max(0, paragraph.index - 4), paragraph.index).map((p) => p.text).join('\n'));
}

function isContinuationLine(p) {
  return CONTINUATION_LINE_RE.test(p.text || '');
}

function previousNonEmptyParagraph(doc, paragraph) {
  for (let i = paragraph.index - 1; i >= 0; i -= 1) {
    const p = doc.paragraphs[i];
    if (p?.text?.trim()) return p;
  }
  return null;
}

function nextNonEmptyParagraph(doc, paragraph) {
  for (let i = paragraph.index + 1; i < doc.paragraphs.length; i += 1) {
    const p = doc.paragraphs[i];
    if (p?.text?.trim()) return p;
  }
  return null;
}

function isAppendixTitleParagraph(doc, p) {
  const prev = previousNonEmptyParagraph(doc, p);
  return Boolean(prev && APPENDIX_RE.test(prev.text));
}

function isInAppendix(doc, p) {
  for (let i = p.index; i >= 0; i -= 1) {
    if (APPENDIX_RE.test(doc.paragraphs[i]?.text || '')) return true;
  }
  return false;
}

function hasTwoLineAppendixTitle(doc, p) {
  const next = nextNonEmptyParagraph(doc, p);
  return Boolean(next && !isProbableHeading(next) && next.text.trim().length > 3);
}

function isNumberedMeasurementLine(text) {
  return MEASUREMENT_AFTER_NUMBER_RE.test(text || '');
}

function isProbableHeading(p) {
  const text = (p.text || '').trim();
  if (!text || text.length > 180 || /[.;:]$/.test(text)) return false;
  if (NUMBERED_HEADING_RE.test(text) && !isNumberedMeasurementLine(text)) return true;
  const norm = normalizeHeading(text);
  if (STRUCTURAL_HEADINGS.has(norm) || APPENDIX_RE.test(text)) return true;
  if (/heading|заголовок/i.test(p.styleName || '')) return true;
  return /^[А-ЯЁ\s,.-]{4,}$/.test(text) && text.split(/\s+/).length <= 8;
}

function tocNumberMap(doc) {
  const map = new Map();
  for (const p of tocEntries(doc, 120)) {
    const match = p.text.match(NUMBERED_HEADING_RE);
    if (!match) continue;
    const title = normalizeTocEntryTitle(match[2] || '');
    if (title) map.set(title, match[1]);
  }
  return map;
}

function headingNumberFromTextOrToc(p, tocMap) {
  const m = p.text.match(NUMBERED_HEADING_RE);
  if (m) return m[1];
  const key = normalizeTocEntryTitle(p.text || '');
  return tocMap.get(key) || null;
}

function headingTitleForCapsCheck(p, tocMap) {
  const m = p.text.match(NUMBERED_HEADING_RE);
  if (m) return m[2].trim();
  const key = normalizeTocEntryTitle(p.text || '');
  if (tocMap.has(key) || isProbableHeading(p)) return p.text.trim();
  return null;
}

function isAllCapsHeadingTitle(title) {
  const letters = (title.match(/[А-ЯЁA-Zа-яёa-z]/g) || []).join('');
  if (letters.length < 5) return false;
  const lower = (title.match(/[а-яёa-z]/g) || []).length;
  if (lower > 0) return false;
  const words = title.split(/\s+/).filter(Boolean);
  const allowedCaps = /^(LLM|LSTM|GRU|ARIMA|ER|БД|API|UI|UX|IoT|SQL|HTTP|ГОСТ|ВКР)$/i;
  return words.some((w) => !allowedCaps.test(w.replace(/[.,;:()]/g, '')));
}

function hasNumberAbove(numbered, number, p) {
  return numbered.some(([n, para]) => n === number && para.index < p.index);
}

function findTocHeading(doc) {
  return doc.paragraphs.find((p) => ['СОДЕРЖАНИЕ', 'ОГЛАВЛЕНИЕ'].includes(normalizeHeading(p.text))) || null;
}

function looksLikeTocEntry(text) {
  return /\.{2,}\s*\d+\s*$/.test(text) || /\t\s*\d+\s*$/.test(text) || /^\s*\d+(?:\.\d+)*\s+.+\s+\d+\s*$/.test(text);
}

function normalizeTocEntryTitle(text) {
  return normalizeHeading(String(text || '')
    .replace(/\.{2,}\s*\d+\s*$/, '')
    .replace(/\t+\s*\d+\s*$/, '')
    .replace(/\s+\d+\s*$/, ''));
}

function tocEntries(doc, maxLines = 90) {
  const toc = findTocHeading(doc);
  if (!toc) return [];
  const out = [];
  for (const p of doc.paragraphs.slice(toc.index + 1, toc.index + 1 + maxLines)) {
    const norm = normalizeHeading(p.text);
    if (norm === 'ВВЕДЕНИЕ' && out.length) break;
    if (looksLikeTocEntry(p.text) || /toc/i.test(p.styleName || '')) out.push(p);
  }
  return out;
}

function firstParagraphWith(doc, predicate) {
  return doc.paragraphs.find(predicate) || null;
}

function bibliographyBounds(doc) {
  const start = doc.paragraphs.findIndex((p) => BIB_HEADINGS.includes(normalizeHeading(p.text)));
  if (start < 0) return null;
  let end = doc.paragraphs.length;
  for (let i = start + 1; i < doc.paragraphs.length; i += 1) {
    const p = doc.paragraphs[i];
    if (APPENDIX_RE.test(p.text) || normalizeHeading(p.text) === 'ПРИЛОЖЕНИЕ') {
      end = i;
      break;
    }
  }
  return [start, end];
}

function isInBibliographyByBounds(p, bounds) {
  return bounds && p.index >= bounds[0] && p.index < bounds[1];
}

function bibliographyParagraphs(doc) {
  const bounds = bibliographyBounds(doc);
  if (!bounds) return [];
  return doc.paragraphs.slice(bounds[0] + 1, bounds[1]).filter((p) => p.text.trim());
}

function extractReferenceNumbers(text) {
  const nums = [];
  for (const match of String(text || '').matchAll(REFERENCE_INLINE_RE)) {
    const inner = match[1];
    if (isCodeIndexReferenceContext(text, match.index, match.index + match[0].length)) continue;
    const parts = inner.split(/[;,]/).flatMap((chunk) => {
      const range = chunk.split(/[–—-]/).map((x) => Number.parseInt(x.trim(), 10)).filter(Number.isFinite);
      if (range.length === 2 && range[1] >= range[0] && range[1] - range[0] <= 50) {
        return Array.from({ length: range[1] - range[0] + 1 }, (_, i) => range[0] + i);
      }
      const n = Number.parseInt(chunk.trim(), 10);
      return Number.isFinite(n) ? [n] : [];
    });
    nums.push(...parts);
  }
  return nums;
}

function isCodeIndexReferenceContext(text, start, end) {
  const before = text.slice(Math.max(0, start - 16), start);
  const after = text.slice(end, Math.min(text.length, end + 16));
  return /[A-Za-z_][A-Za-z0-9_\.\)"']*$/.test(before) || /^\s*(?:\[|\(|=>|=|;|\{|\})/.test(after);
}

function captionMaps(doc) {
  const figures = new Map();
  const tables = new Map();
  const listings = new Map();
  for (const p of doc.paragraphs) {
    let m = p.text.match(FIGURE_CAPTION_RE);
    if (m) figures.set(normalizeObjectNumber(m[1]), p);
    m = p.text.match(TABLE_CAPTION_RE);
    if (m) tables.set(normalizeObjectNumber(m[1]), p);
    m = p.text.match(LISTING_CAPTION_RE);
    if (m) listings.set(normalizeObjectNumber(m[1]), p);
  }
  return { figures, tables, listings };
}

function normalizeObjectNumber(value) {
  return String(value || '').replace(/\s+/g, '').replace(',', '.').toUpperCase();
}

function collectObjectRefs(pattern, text) {
  const refs = new Set();
  for (const match of String(text || '').matchAll(pattern)) {
    const a = normalizeObjectNumber(match[1]);
    const b = match[2] ? normalizeObjectNumber(match[2]) : null;
    for (const n of expandObjectRange(a, b)) refs.add(n);
  }
  return refs;
}

function expandObjectRange(start, end) {
  const out = new Set();
  if (!start) return out;
  out.add(start);
  if (!end) return out;
  const s = splitNumberSuffix(start);
  let e = splitNumberSuffix(end);
  if (!e && /^\d+$/.test(end) && s) e = { prefix: s.prefix, value: Number.parseInt(end, 10) };
  if (s && e && s.prefix === e.prefix && e.value >= s.value && e.value - s.value <= 60) {
    for (let i = s.value; i <= e.value; i += 1) out.add(`${s.prefix}${i}`);
  } else {
    out.add(end);
  }
  return out;
}

function splitNumberSuffix(value) {
  const m = String(value).match(/^(.*?)(\d+)$/);
  if (!m) return null;
  return { prefix: m[1], value: Number.parseInt(m[2], 10) };
}

function captionFullText(doc, p) {
  const parts = [p.text.trim()];
  const next = nextNonEmptyParagraph(doc, p);
  if (next && CAPTION_SOURCE_ONLY_RE.test(next.text)) parts.push(next.text.trim());
  return parts.join(' ');
}

function captionHasSourceOrAuthor(text) {
  return AUTHOR_MARK_RE.test(text) || SOURCE_REF_RE.test(text);
}

function captionIsMultiline(doc, p) {
  const next = nextNonEmptyParagraph(doc, p);
  return Boolean(next && CAPTION_SOURCE_ONLY_RE.test(next.text));
}

function appendCaptionCommonIssues(issues, doc, p, objectType, number, opts = {}) {
  const full = captionFullText(doc, p);
  if (opts.sourceRequired !== false && !captionHasSourceOrAuthor(full)) {
    issues.push(issueForParagraph({ p, level: 'warning', code: 'CAPTION_MISSING_SOURCE_OR_AUTHOR', message: `В подписи ${objectType} ${number} нет источника или отметки «(Разработано автором)».`, recommendation: 'Добавьте источник в квадратных скобках или отметку авторства в круглых скобках.' }));
  }
  if (AUTHOR_BRACKETS_RE.test(full)) {
    issues.push(issueForParagraph({ p, level: 'warning', code: 'CAPTION_AUTHOR_BRACKETS', message: 'Отметка «Разработано автором» должна быть в круглых, а не квадратных скобках.', recommendation: 'Используйте «(Разработано автором)».' }));
  }
  if (AUTHOR_MARK_RE.test(full) && !AUTHOR_MARK_EXACT_RE.test(full)) {
    issues.push(issueForParagraph({ p, level: 'info', code: 'CAPTION_AUTHOR_CASE', message: 'Лучше писать отметку авторства в едином виде: «(Разработано автором)».', recommendation: 'Приведите регистр фразы к стандартному виду.' }));
  }
  if (!opts.skipSpacing && doc.canCheckLayout && p.lineSpacing != null) {
    const multiline = captionIsMultiline(doc, p) || p.text.length > 85;
    const expected = multiline ? 1.0 : 1.5;
    if (!approxEqual(p.lineSpacing, expected, 0.12)) {
      const mode = multiline ? 'Многострочная подпись' : 'Однострочная подпись';
      issues.push(issueForParagraph({ p, level: 'warning', code: 'CAPTION_BAD_LINE_SPACING', message: `${mode} ${objectType} должна иметь интервал ${expected}. Сейчас: ${round(p.lineSpacing, 2)}.`, recommendation: `Установите интервал ${expected}.` }));
    }
  }
}

function appendTableListingCaptionSpacingIssues(issues, p, code, message) {
  if (p.lineSpacing != null && !approxEqual(p.lineSpacing, 1.0, 0.12)) {
    issues.push(issueForParagraph({ p, level: 'warning', code, message: `${message} Сейчас интервал: ${round(p.lineSpacing, 2)}.`, recommendation: 'Установите одинарный интервал для подписи.' }));
  }
  if (p.firstLineIndentCm != null && Math.abs(p.firstLineIndentCm) > 0.15) {
    issues.push(issueForParagraph({ p, level: 'warning', code, message: `${message} Сейчас отступ: ${round(p.firstLineIndentCm, 2)} см.`, recommendation: 'Уберите абзацный отступ у подписи.' }));
  }
  if ((p.spaceBeforePt != null && p.spaceBeforePt > 0.5) || (p.spaceAfterPt != null && p.spaceAfterPt > 0.5)) {
    issues.push(issueForParagraph({ p, level: 'warning', code, message: `${message} Сейчас интервалы до/после: ${p.spaceBeforePt ?? '?'} / ${p.spaceAfterPt ?? '?'} пт.`, recommendation: 'Уберите интервалы до и после подписи.' }));
  }
}

function formulaNumber(p) {
  const text = p.text || '';
  if (!MATH_OPERATOR_RE.test(text)) return null;
  const m = text.match(FORMULA_LINE_RE);
  return m ? m[1] : null;
}

function formulaSequenceKey(number) {
  const parts = String(number).toUpperCase().split('.');
  if (parts.length < 2) return null;
  const value = Number.parseInt(parts.at(-1), 10);
  if (!Number.isFinite(value)) return null;
  return { prefix: parts.slice(0, -1).join('.'), value };
}

function issueForParagraph({ p, level, code, message, recommendation = '', gost_ref = '' }) {
  return issue({ level, code, message, location: paragraphLocation(p), excerpt: paragraphExcerpt(p), recommendation, gost_ref });
}

function issue({ level, code, message, location = '', excerpt = '', recommendation = '', gost_ref = '' }) {
  return { level, code, message, location, excerpt, recommendation, gost_ref };
}

function dedupeIssues(issues) {
  const seen = new Set();
  const out = [];
  for (const item of issues) {
    const key = `${item.level}|${item.code}|${item.location}|${item.message}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function paragraphLocation(p) {
  if (p.pageNumber) return `стр. ${p.pageNumber}, абзац ${p.index + 1}`;
  if (p.estimatedPageNumber) return `примерно стр. ${p.estimatedPageNumber}, абзац ${p.index + 1}`;
  return `абзац ${p.index + 1}`;
}

function paragraphExcerpt(p) {
  let text = p.text || '';
  const label = p.listLabel || (p.listNumber != null ? `${p.listNumber}.` : '');
  if (label && !text.trimStart().startsWith(label)) text = `${label} ${text}`;
  return previewText(text);
}

function previewText(text, limit = 160) {
  const value = String(text || '').replace(/\n|\t/g, ' ').replace(/\s+/g, ' ').trim();
  return value.length <= limit ? value : `${value.slice(0, limit - 1).trimEnd()}…`;
}

function normalizeHeading(text) {
  return String(text || '').replace(/\u00a0/g, ' ').replace(/\t/g, ' ').trim().replace(/[.]+$/, '').replace(/\s+/g, ' ').toUpperCase();
}

function approxEqual(value, expected, tolerance = 0.15) {
  return value != null && Math.abs(Number(value) - expected) <= tolerance;
}

function countWords(text) {
  return (String(text || '').match(/[A-Za-zА-Яа-яЁё0-9]+/g) || []).length;
}

function numOrNull(value) {
  if (value == null || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function round(value, digits = 2) {
  const factor = 10 ** digits;
  return Math.round(Number(value) * factor) / factor;
}

/* ===== src/document-parser.js ===== */

const DOCX_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

async function parseDocumentFile(file, deps = {}) {
  const name = file?.name || 'document';
  const ext = name.split('.').pop().toLowerCase();
  if (ext === 'docx') return parseDocx(file, deps);
  if (ext === 'pdf') return parsePdf(file, deps);
  if (ext === 'txt') return parseText(file);
  throw new Error('Поддерживаются файлы .docx, .pdf и .txt. Для полной проверки лучше использовать .docx.');
}

async function parseText(file) {
  const text = await file.text();
  const paragraphs = text.split(/\r?\n/).map((line, index) => baseParagraph(index, line));
  return normalizeDocument({
    fileName: file.name,
    fileType: 'txt',
    text,
    paragraphs,
    sections: [],
    pageCount: null,
    tablesCount: 0,
    imagesCount: 0,
    wordsCount: countWords(text),
    canCheckLayout: false,
    warnings: ['TXT не содержит сведений о полях, шрифтах и интервалах. Проверены только текстовые правила.'],
  });
}

async function parsePdf(file, deps = {}) {
  const pdfjsLib = deps.pdfjsLib || globalThis.pdfjsLib;
  if (!pdfjsLib) throw new Error('PDF.js не загружен.');
  if (pdfjsLib.GlobalWorkerOptions && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs';
  }
  const data = new Uint8Array(await file.arrayBuffer());
  const loadingTask = pdfjsLib.getDocument({ data });
  const pdf = await loadingTask.promise;
  const paragraphs = [];
  const pageTexts = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const lines = groupPdfTextItemsToLines(content.items || []);
    pageTexts.push(...lines);
    for (const line of lines) {
      paragraphs.push({ ...baseParagraph(paragraphs.length, line), pageNumber });
    }
  }
  const text = pageTexts.join('\n');
  return normalizeDocument({
    fileName: file.name,
    fileType: 'pdf',
    text,
    paragraphs,
    sections: [],
    pageCount: pdf.numPages,
    tablesCount: 0,
    imagesCount: 0,
    wordsCount: countWords(text),
    canCheckLayout: false,
    warnings: ['PDF проверяется по извлечённому тексту. Разметка Word, поля, шрифты и интервалы проверяются только в DOCX.'],
  });
}

async function parseDocx(file, deps = {}) {
  const JSZip = deps.JSZip || globalThis.JSZip;
  if (!JSZip) throw new Error('JSZip не загружен.');
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const documentXml = await readZipText(zip, 'word/document.xml');
  if (!documentXml) throw new Error('В DOCX не найден word/document.xml. Возможно, файл повреждён.');

  const parser = new DOMParser();
  const documentDom = parser.parseFromString(documentXml, 'application/xml');
  const styles = await parseStyles(zip, parser);
  const numbering = await parseNumbering(zip, parser);
  const body = first(documentDom, 'body') || documentDom.documentElement;
  const sections = extractSections(documentDom);
  const paragraphs = [];

  let currentPageNumber = 1;
  let hasExactPageMarkers = false;
  walkDocumentBody(body, (pNode, inTable) => {
    const paragraph = parseParagraphNode(pNode, paragraphs.length, styles, inTable);
    const leadingBreaks = countLeadingPageBreakMarkers(pNode);
    const totalBreaks = countPageBreakMarkers(pNode);
    if (totalBreaks > 0) hasExactPageMarkers = true;
    paragraph.pageNumber = currentPageNumber + leadingBreaks;
    if (paragraph.text || paragraph.styleName || paragraph.numberingId) paragraphs.push(paragraph);
    currentPageNumber += totalBreaks;
  });

  applyNumbering(paragraphs, numbering);
  assignSectionIndexes(paragraphs, sections);
  const text = paragraphs.map((p) => p.text).join('\n');
  const tablesCount = all(documentDom, 'tbl').length;
  const imagesCount = countImages(zip, documentDom);
  const pageCount = estimateDocxPageCount(documentDom, paragraphs);
  if (!hasExactPageMarkers) {
    for (const p of paragraphs) p.pageNumber = null;
    assignEstimatedPageNumbers(paragraphs, pageCount);
  }

  return normalizeDocument({
    fileName: file.name,
    fileType: 'docx',
    text,
    paragraphs,
    sections,
    pageCount,
    tablesCount,
    imagesCount,
    wordsCount: countWords(text),
    canCheckLayout: true,
    warnings: browserLayoutWarnings(paragraphs, sections, hasExactPageMarkers),
  });
}

function walkDocumentBody(node, onParagraph, inTable = false) {
  for (const child of Array.from(node.childNodes || [])) {
    if (child.nodeType !== 1) continue;
    const name = localName(child);
    if (name === 'p') onParagraph(child, inTable);
    else if (name === 'tbl') walkDocumentBody(child, onParagraph, true);
    else walkDocumentBody(child, onParagraph, inTable);
  }
}

function parseParagraphNode(pNode, index, styles, inTable) {
  const pPr = first(pNode, 'pPr');
  const styleId = attr(first(pPr, 'pStyle'), 'val');
  const style = styleId ? styles.get(styleId) : null;
  const directFont = paragraphDirectFonts(pNode);
  const directSizes = paragraphDirectSizes(pNode);
  const spacing = first(pPr, 'spacing');
  const indent = first(pPr, 'ind');
  const numPr = first(pPr, 'numPr');
  const jc = attr(first(pPr, 'jc'), 'val');

  return {
    index,
    text: paragraphText(pNode),
    styleName: style?.name || styleId || '',
    alignment: mapAlignment(jc || style?.alignment),
    fontNames: uniq([...directFont, ...(style?.fontNames || [])]),
    fontSizesPt: uniqNumbers([...directSizes, ...(style?.fontSizesPt || [])]),
    bold: boolOrNull(has(pNode, 'b') || style?.bold),
    italic: boolOrNull(has(pNode, 'i') || style?.italic),
    firstLineIndentCm: twipsToCm(attr(indent, 'firstLine') ?? attr(indent, 'firstLineChars')),
    lineSpacing: parseLineSpacing(spacing),
    spaceBeforePt: twipsToPt(attr(spacing, 'before')),
    spaceAfterPt: twipsToPt(attr(spacing, 'after')),
    pageNumber: null,
    estimatedPageNumber: null,
    numberingId: attr(first(numPr, 'numId'), 'val') || style?.numberingId || null,
    numberingLevel: safeInt(attr(first(numPr, 'ilvl'), 'val')) ?? style?.numberingLevel ?? null,
    numberingFormat: '',
    listLabel: '',
    listNumber: null,
    sectionIndex: null,
    inTable,
  };
}

function paragraphText(pNode) {
  const chunks = [];
  const walk = (node) => {
    for (const child of Array.from(node.childNodes || [])) {
      if (child.nodeType === 3) continue;
      if (child.nodeType !== 1) continue;
      const name = localName(child);
      if (name === 't') chunks.push(child.textContent || '');
      else if (name === 'tab') chunks.push('\t');
      else if (name === 'br' || name === 'cr') chunks.push('\n');
      else walk(child);
    }
  };
  walk(pNode);
  return chunks.join('').replace(/\u00a0/g, ' ');
}

function paragraphDirectFonts(pNode) {
  const names = [];
  for (const rFonts of all(pNode, 'rFonts')) {
    for (const key of ['ascii', 'hAnsi', 'cs', 'eastAsia']) {
      const value = attr(rFonts, key);
      if (value) names.push(value);
    }
  }
  return uniq(names);
}

function paragraphDirectSizes(pNode) {
  const sizes = [];
  for (const sz of all(pNode, 'sz')) {
    const value = safeFloat(attr(sz, 'val'));
    if (value) sizes.push(value / 2);
  }
  return uniqNumbers(sizes);
}

async function parseStyles(zip, parser) {
  const xml = await readZipText(zip, 'word/styles.xml');
  const styles = new Map();
  if (!xml) return styles;
  const dom = parser.parseFromString(xml, 'application/xml');
  for (const styleNode of all(dom, 'style')) {
    const id = attr(styleNode, 'styleId');
    if (!id) continue;
    const name = attr(first(styleNode, 'name'), 'val') || id;
    const rPr = first(styleNode, 'rPr');
    const pPr = first(styleNode, 'pPr');
    const fontNames = paragraphDirectFonts(rPr || styleNode);
    const fontSizesPt = paragraphDirectSizes(rPr || styleNode);
    const spacing = first(pPr, 'spacing');
    styles.set(id, {
      id,
      name,
      fontNames,
      fontSizesPt,
      bold: has(rPr, 'b'),
      italic: has(rPr, 'i'),
      alignment: attr(first(pPr, 'jc'), 'val'),
      lineSpacing: parseLineSpacing(spacing),
      numberingId: attr(first(first(pPr, 'numPr'), 'numId'), 'val'),
      numberingLevel: safeInt(attr(first(first(pPr, 'numPr'), 'ilvl'), 'val')),
    });
  }
  return styles;
}


async function parseNumbering(zip, parser) {
  const xml = await readZipText(zip, 'word/numbering.xml');
  const numbering = { abstractNums: new Map(), nums: new Map() };
  if (!xml) return numbering;

  const dom = parser.parseFromString(xml, 'application/xml');
  for (const abstractNode of all(dom, 'abstractNum')) {
    const abstractNumId = attr(abstractNode, 'abstractNumId');
    if (abstractNumId == null) continue;
    const levels = new Map();
    for (const lvlNode of all(abstractNode, 'lvl')) {
      const ilvl = safeInt(attr(lvlNode, 'ilvl')) ?? 0;
      const start = safeInt(attr(first(lvlNode, 'start'), 'val')) ?? 1;
      const numFmt = attr(first(lvlNode, 'numFmt'), 'val') || 'decimal';
      const lvlText = attr(first(lvlNode, 'lvlText'), 'val') || `%${ilvl + 1}.`;
      const suffix = attr(first(lvlNode, 'suff'), 'val') || 'tab';
      levels.set(ilvl, { ilvl, start, numFmt, lvlText, suffix });
    }
    numbering.abstractNums.set(String(abstractNumId), { abstractNumId: String(abstractNumId), levels });
  }

  for (const numNode of all(dom, 'num')) {
    const numId = attr(numNode, 'numId');
    const abstractNumId = attr(first(numNode, 'abstractNumId'), 'val');
    if (numId == null || abstractNumId == null) continue;
    const overrides = new Map();
    for (const overrideNode of all(numNode, 'lvlOverride')) {
      const ilvl = safeInt(attr(overrideNode, 'ilvl')) ?? 0;
      const startOverride = safeInt(attr(first(overrideNode, 'startOverride'), 'val'));
      const lvlNode = first(overrideNode, 'lvl');
      const override = {};
      if (startOverride != null) override.start = startOverride;
      if (lvlNode) {
        override.numFmt = attr(first(lvlNode, 'numFmt'), 'val') || undefined;
        override.lvlText = attr(first(lvlNode, 'lvlText'), 'val') || undefined;
      }
      overrides.set(ilvl, override);
    }
    numbering.nums.set(String(numId), { numId: String(numId), abstractNumId: String(abstractNumId), overrides });
  }

  return numbering;
}

function applyNumbering(paragraphs, numbering) {
  const states = new Map();
  for (const p of paragraphs) {
    if (p.numberingId == null || p.numberingId === '') continue;
    const numId = String(p.numberingId);
    const level = Number.isInteger(p.numberingLevel) ? p.numberingLevel : 0;
    const state = states.get(numId) || { counters: [] };
    const currentDef = resolveNumberingLevel(numbering, numId, level) || fallbackLevelDef(level);

    for (let i = 0; i < level; i += 1) {
      const parentDef = resolveNumberingLevel(numbering, numId, i) || fallbackLevelDef(i);
      if (!Number.isFinite(state.counters[i])) state.counters[i] = parentDef.start || 1;
    }

    const start = currentDef.start || 1;
    if (!Number.isFinite(state.counters[level])) state.counters[level] = start;
    else state.counters[level] += 1;
    state.counters.length = level + 1;

    const label = buildListLabel(numbering, numId, level, state.counters, currentDef);
    p.numberingLevel = level;
    p.numberingFormat = currentDef.numFmt || '';
    p.listLabel = label;
    p.listNumber = Number.isFinite(state.counters[level]) ? state.counters[level] : p.listNumber;
    states.set(numId, state);
  }
}

function resolveNumberingLevel(numbering, numId, level) {
  const num = numbering?.nums?.get(String(numId));
  const abstractNum = num ? numbering.abstractNums.get(String(num.abstractNumId)) : null;
  const base = abstractNum?.levels?.get(level);
  const override = num?.overrides?.get(level);
  if (!base && !override) return null;
  return { ...fallbackLevelDef(level), ...(base || {}), ...(override || {}) };
}

function fallbackLevelDef(level) {
  return { ilvl: level, start: 1, numFmt: 'decimal', lvlText: `%${level + 1}.`, suffix: 'tab' };
}

function buildListLabel(numbering, numId, level, counters, levelDef) {
  const fmt = String(levelDef?.numFmt || 'decimal');
  const text = String(levelDef?.lvlText || '');
  if (/bullet/i.test(fmt)) return text && !/%\d/.test(text) ? text : '•';

  const fromTemplate = text.replace(/%(\d+)/g, (_, rawLevel) => {
    const refLevel = Number.parseInt(rawLevel, 10) - 1;
    const value = counters[refLevel];
    if (!Number.isFinite(value)) return '';
    const refDef = resolveNumberingLevel(numbering, numId, refLevel) || fallbackLevelDef(refLevel);
    return formatListNumber(value, refDef.numFmt);
  }).trim();

  if (fromTemplate) return fromTemplate;
  return counters.slice(0, level + 1).filter(Number.isFinite).join('.') + '.';
}

function formatListNumber(value, fmt) {
  const number = Number(value);
  const format = String(fmt || 'decimal').toLowerCase();
  if (!Number.isFinite(number)) return '';
  if (format === 'decimalzero') return String(number).padStart(2, '0');
  if (format === 'lowerletter') return toLetters(number).toLowerCase();
  if (format === 'upperletter') return toLetters(number).toUpperCase();
  if (format === 'lowerroman') return toRoman(number).toLowerCase();
  if (format === 'upperroman') return toRoman(number).toUpperCase();
  return String(number);
}

function toLetters(value) {
  let n = Math.max(1, Math.floor(Number(value)));
  let out = '';
  while (n > 0) {
    n -= 1;
    out = String.fromCharCode(65 + (n % 26)) + out;
    n = Math.floor(n / 26);
  }
  return out;
}

function toRoman(value) {
  let n = Math.max(1, Math.min(3999, Math.floor(Number(value))));
  const parts = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let out = '';
  for (const [valuePart, roman] of parts) {
    while (n >= valuePart) {
      out += roman;
      n -= valuePart;
    }
  }
  return out;
}

function extractSections(documentDom) {
  const sections = [];
  for (const sectPr of all(documentDom, 'sectPr')) {
    const pgSz = first(sectPr, 'pgSz');
    const pgMar = first(sectPr, 'pgMar');
    const index = sections.length + 1;
    sections.push({
      index,
      pageWidthCm: twipsToCm(attr(pgSz, 'w')),
      pageHeightCm: twipsToCm(attr(pgSz, 'h')),
      marginLeftCm: twipsToCm(attr(pgMar, 'left')),
      marginRightCm: twipsToCm(attr(pgMar, 'right')),
      marginTopCm: twipsToCm(attr(pgMar, 'top')),
      marginBottomCm: twipsToCm(attr(pgMar, 'bottom')),
    });
  }
  if (!sections.length) {
    sections.push({ index: 1, pageWidthCm: null, pageHeightCm: null, marginLeftCm: null, marginRightCm: null, marginTopCm: null, marginBottomCm: null });
  }
  return sections;
}

function assignSectionIndexes(paragraphs, sections) {
  if (!paragraphs.length) return;
  if (sections.length === 1) {
    for (const p of paragraphs) p.sectionIndex = sections[0].index;
    return;
  }
  // У DOCX секции часто задаются в последнем абзаце секции. В браузерной версии
  // без полноценного layout-движка безопасно привязываем все абзацы к последней
  // рабочей секции. Это лучше, чем ложная точность.
  const mainSection = sections.at(-1).index;
  for (const p of paragraphs) p.sectionIndex = mainSection;
}

function countImages(zip, documentDom) {
  const mediaFiles = Object.keys(zip.files || {}).filter((name) => /^word\/media\//i.test(name));
  if (mediaFiles.length) return mediaFiles.length;
  return all(documentDom, 'drawing').length + all(documentDom, 'pict').length;
}

function estimateDocxPageCount(documentDom, paragraphs) {
  const rendered = all(documentDom, 'lastRenderedPageBreak').length;
  if (rendered) return rendered + 1;
  const explicit = all(documentDom, 'br').filter((node) => attr(node, 'type') === 'page').length;
  if (explicit) return explicit + 1;
  const words = countWords(paragraphs.map((p) => p.text).join(' '));
  return words ? Math.max(1, Math.round(words / 350)) : null;
}


function countPageBreakMarkers(pNode) {
  return all(pNode, 'lastRenderedPageBreak').length + all(pNode, 'br').filter((node) => attr(node, 'type') === 'page').length;
}

function countLeadingPageBreakMarkers(pNode) {
  let count = 0;
  let seenText = false;
  const walk = (node) => {
    if (seenText) return;
    for (const child of Array.from(node.childNodes || [])) {
      if (seenText) return;
      if (child.nodeType !== 1) continue;
      const name = localName(child);
      if (name === 't' && String(child.textContent || '').trim()) {
        seenText = true;
        return;
      }
      if (name === 'lastRenderedPageBreak' || (name === 'br' && attr(child, 'type') === 'page')) {
        count += 1;
        continue;
      }
      walk(child);
    }
  };
  walk(pNode);
  return count;
}

function assignEstimatedPageNumbers(paragraphs, pageCount) {
  if (!paragraphs.length || !pageCount) return;
  const totalWords = Math.max(1, countWords(paragraphs.map((p) => p.text).join(' ')));
  let seenWords = 0;
  for (const p of paragraphs) {
    const before = seenWords;
    const currentWords = Math.max(0, countWords(p.text));
    const ratio = before / totalWords;
    p.estimatedPageNumber = Math.min(pageCount, Math.max(1, Math.floor(ratio * pageCount) + 1));
    seenWords += currentWords;
  }
}

function groupPdfTextItemsToLines(items) {
  const rows = [];
  for (const item of items) {
    const str = (item.str || '').trim();
    if (!str) continue;
    const transform = item.transform || [];
    const x = transform[4] || 0;
    const y = Math.round((transform[5] || 0) / 3) * 3;
    let row = rows.find((r) => Math.abs(r.y - y) <= 3);
    if (!row) {
      row = { y, items: [] };
      rows.push(row);
    }
    row.items.push({ x, str });
  }
  return rows
    .sort((a, b) => b.y - a.y)
    .map((row) => row.items.sort((a, b) => a.x - b.x).map((x) => x.str).join(' ').replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

function browserLayoutWarnings(paragraphs, sections, hasExactPageMarkers = false) {
  const warnings = [];
  const hasFont = paragraphs.some((p) => p.fontNames.length || p.fontSizesPt.length);
  if (!hasFont) warnings.push('В документе мало прямых сведений о шрифте: часть стилей может быть задана наследованием Word.');
  if (!sections.some((s) => s.marginLeftCm != null)) warnings.push('Не удалось прочитать поля страницы из DOCX.');
  return warnings;
}

async function readZipText(zip, path) {
  const entry = zip.file(path);
  return entry ? entry.async('text') : '';
}

function baseParagraph(index, text) {
  return {
    index,
    text,
    styleName: '',
    alignment: null,
    fontNames: [],
    fontSizesPt: [],
    bold: null,
    italic: null,
    firstLineIndentCm: null,
    lineSpacing: null,
    spaceBeforePt: null,
    spaceAfterPt: null,
    pageNumber: null,
    estimatedPageNumber: null,
    numberingId: null,
    numberingLevel: null,
    numberingFormat: '',
    listLabel: '',
    listNumber: null,
    sectionIndex: null,
    inTable: false,
  };
}

function first(node, wantedLocalName) {
  if (!node) return null;
  return Array.from(node.getElementsByTagNameNS?.(DOCX_NS, wantedLocalName) || [])[0]
    || Array.from(node.getElementsByTagName?.(`w:${wantedLocalName}`) || [])[0]
    || Array.from(node.getElementsByTagName?.(wantedLocalName) || [])[0]
    || null;
}

function all(node, wantedLocalName) {
  if (!node) return [];
  const direct = Array.from(node.getElementsByTagNameNS?.(DOCX_NS, wantedLocalName) || []);
  if (direct.length) return direct;
  const prefixed = Array.from(node.getElementsByTagName?.(`w:${wantedLocalName}`) || []);
  const plain = Array.from(node.getElementsByTagName?.(wantedLocalName) || []);
  const mixed = [...prefixed, ...plain];
  return [...new Set(mixed)];
}

function localName(node) {
  return node.localName || node.nodeName?.split(':').pop() || '';
}

function attr(node, local) {
  if (!node) return null;
  return node.getAttribute?.(`w:${local}`) ?? node.getAttribute?.(local) ?? node.getAttributeNS?.(DOCX_NS, local) ?? null;
}

function has(node, local) {
  if (!node) return false;
  return all(node, local).length > 0;
}

function mapAlignment(value) {
  const v = String(value || '').toLowerCase();
  if (v === 'both') return 'justify';
  if (['left', 'center', 'right', 'justify'].includes(v)) return v;
  return null;
}

function parseLineSpacing(spacing) {
  if (!spacing) return null;
  const line = safeFloat(attr(spacing, 'line'));
  const rule = attr(spacing, 'lineRule');
  if (!line) return null;
  if (!rule || rule === 'auto') return round(line / 240, 2);
  return round(line / 240, 2);
}

function twipsToCm(value) {
  const n = safeFloat(value);
  if (!n) return null;
  return round(n / 567, 2);
}

function twipsToPt(value) {
  const n = safeFloat(value);
  if (n == null) return null;
  return round(n / 20, 2);
}

function safeInt(value) {
  if (value == null || value === '') return null;
  const n = Number.parseInt(String(value).replace(',', '.'), 10);
  return Number.isFinite(n) ? n : null;
}

function safeFloat(value) {
  if (value == null || value === '') return null;
  const n = Number.parseFloat(String(value).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
}

function boolOrNull(value) {
  return value ? true : null;
}

function uniq(values) {
  return [...new Set(values.filter(Boolean).map((x) => String(x).trim()).filter(Boolean))];
}

function uniqNumbers(values) {
  return [...new Set(values.filter((x) => Number.isFinite(Number(x))).map((x) => round(Number(x), 2)))];
}

function countWords(text) {
  return (String(text || '').match(/[A-Za-zА-Яа-яЁё0-9]+/g) || []).length;
}

function round(value, digits = 2) {
  const factor = 10 ** digits;
  return Math.round(Number(value) * factor) / factor;
}

/* ===== src/vkr-gost-checker.js ===== */

const CDN = {
  jszip: 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js',
  pdfjsModule: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs',
};

class VkrGostChecker extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.file = null;
    this.doc = null;
    this.report = null;
    this.filter = 'visible';
    this.title = '';
    this.reviewerName = '';
    this.state = { loading: false, error: '', message: '' };
  }

  connectedCallback() {
    this.render();
    this.bindEvents();
  }

  render() {
    this.shadowRoot.innerHTML = `
      <style>${componentStyles}</style>
      <div class="shell compact">
        <section class="panel checker-panel">
          <div class="drop" id="drop">
            <input id="file" type="file" accept=".docx,.pdf,.txt,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/pdf,text/plain">
            <div>
              <strong id="dropTitle">Выбрать файл ВКР</strong>
              <span id="dropHint">DOCX / PDF / TXT</span>
            </div>
          </div>
          <div class="actions">
            <button class="primary" id="checkBtn">Проверить</button>
            <button class="secondary" id="resetBtn" type="button">Сбросить</button>
          </div>
          <div class="status ${this.state.error ? 'error' : ''}" id="status">${this.statusHtml()}</div>
          <div class="privacy"><b>Конфиденциальность:</b> ${escapeHtml(PRIVACY_DISCLAIMER)}</div>
        </section>

        <section class="results ${this.report ? 'visible' : ''}" id="results">
          ${this.report ? this.renderReport() : ''}
        </section>
      </div>
    `;
  }

  bindEvents() {
    const fileInput = this.$('#file');
    const drop = this.$('#drop');
    const checkBtn = this.$('#checkBtn');
    const resetBtn = this.$('#resetBtn');

    fileInput?.addEventListener('change', (event) => this.setFile(event.target.files?.[0] || null));
    checkBtn?.addEventListener('click', () => this.check());
    resetBtn?.addEventListener('click', () => this.reset());
    if (checkBtn) checkBtn.disabled = this.state.loading || !this.file;

    for (const name of ['dragenter', 'dragover']) {
      drop?.addEventListener(name, (event) => {
        event.preventDefault();
        drop.classList.add('drag');
      });
    }
    for (const name of ['dragleave', 'drop']) {
      drop?.addEventListener(name, (event) => {
        event.preventDefault();
        drop.classList.remove('drag');
      });
    }
    drop?.addEventListener('drop', (event) => {
      const file = event.dataTransfer?.files?.[0] || null;
      if (file) {
        fileInput.value = '';
        this.setFile(file);
      }
    });

    this.$('#downloadJson')?.addEventListener('click', () => this.downloadJson());
    this.$('#downloadHtml')?.addEventListener('click', () => this.downloadHtml());
    this.$('#printPdf')?.addEventListener('click', () => this.printPdf());
    this.shadowRoot.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.filter = btn.dataset.filter;
        this.render();
        this.bindEvents();
      });
    });
  }

  setFile(file) {
    this.file = file;
    this.report = null;
    this.doc = null;
    this.state.error = '';
    this.state.message = file ? `Выбран файл: ${file.name} (${formatBytes(file.size)}).` : '';
    this.render();
    this.bindEvents();
    const checkBtn = this.$('#checkBtn');
    if (checkBtn) checkBtn.disabled = !file;
    if (file && !this.title) this.title = file.name.replace(/\.[^.]+$/, '');
    this.render();
    this.bindEvents();
  }

  async check() {
    if (!this.file) return;
    try {
      this.setLoading(true, 'Готовлю проверку и загружаю браузерные библиотеки…');
      const deps = await this.ensureDeps(this.file);
      this.setLoading(true, 'Разбираю документ в браузере…');
      this.doc = await parseDocumentFile(this.file, deps);
      this.setLoading(true, 'Запускаю правила ГОСТ и собираю отчёт…');
      this.report = runCheck(this.doc);
      this.state.error = '';
      this.state.message = `Проверка завершена. Найдено нарушений для отчёта: ${(this.report.issues || []).filter((item) => item.level !== 'info').length}.`;
      this.setLoading(false);
      this.render();
      this.bindEvents();
      this.dispatchEvent(new CustomEvent('vkr-gost-report', { detail: { report: this.report, document: this.doc }, bubbles: true, composed: true }));
    } catch (error) {
      this.report = null;
      this.doc = null;
      this.setLoading(false);
      this.state.error = error?.message || String(error);
      this.render();
      this.bindEvents();
      if (this.file) this.$('#checkBtn').disabled = false;
    }
  }

  async ensureDeps(file) {
    const ext = file.name.split('.').pop().toLowerCase();
    const deps = {};
    if (ext === 'docx') {
      if (!globalThis.JSZip) await loadClassicScript(CDN.jszip);
      deps.JSZip = globalThis.JSZip;
    }
    if (ext === 'pdf') {
      if (!globalThis.pdfjsLib) {
        globalThis.pdfjsLib = await import(/* @vite-ignore */ CDN.pdfjsModule);
      }
      deps.pdfjsLib = globalThis.pdfjsLib;
    }
    return deps;
  }

  setLoading(value, message = '') {
    this.state.loading = value;
    if (message) this.state.message = message;
    const status = this.$('#status');
    const checkBtn = this.$('#checkBtn');
    if (status) status.innerHTML = this.statusHtml();
    if (checkBtn) checkBtn.disabled = value || !this.file;
  }

  statusHtml() {
    if (this.state.error) return `Ошибка: ${escapeHtml(this.state.error)}`;
    if (this.state.loading) return `<span class="loader"></span>${escapeHtml(this.state.message || 'Выполняю проверку…')}`;
    return escapeHtml(this.state.message || 'Файл не выбран.');
  }

  renderReport() {
    const counters = this.report.stats.issue_counters || {};
    const visible = (this.report.issues || []).filter((item) => item.level !== 'info');
    const filtered = this.filter === 'all'
      ? this.report.issues
      : this.filter === 'visible'
        ? visible
        : this.report.issues.filter((item) => item.level === this.filter);
    const warnings = this.doc?.warnings || [];

    return `
      <div class="summary">
        <div class="score-card">
          <div>
            <small>ГОСТ 7.32-2017</small>
            <div><b>Проверка ВКР</b></div>
            <div class="issue-meta">Файл: ${escapeHtml(this.file?.name || this.doc?.fileName || 'документ')}</div>
            <div class="issue-meta">Баллы не рассчитываются: отчёт содержит только найденные замечания.</div>
          </div>
        </div>
        <div class="stat"><small>Критичные</small><b>${counters.critical || 0}</b></div>
        <div class="stat"><small>Ошибки</small><b>${counters.error || 0}</b></div>
        <div class="stat"><small>Предупреждения</small><b>${counters.warning || 0}</b></div>
        <div class="stat"><small>Абзацев / слов</small><b>${this.report.stats.paragraphs || 0} / ${this.report.stats.words || 0}</b></div>
      </div>
      ${warnings.length ? `<div class="warnings"><b>Ограничения проверки:</b><br>${warnings.map(escapeHtml).join('<br>')}</div>` : ''}
      <div class="toolbar">
        <div class="filters">
          ${this.filterButton('visible', `для отчёта (${visible.length})`)}
          ${this.filterButton('critical', `критичные (${counters.critical || 0})`)}
          ${this.filterButton('error', `ошибки (${counters.error || 0})`)}
          ${this.filterButton('warning', `предупреждения (${counters.warning || 0})`)}
          ${this.filterButton('all', `всё (${counters.total || 0})`)}
        </div>
        <div class="actions">
          <button class="ghost" id="downloadJson">JSON</button>
          <button class="ghost" id="downloadHtml">HTML-отчёт</button>
          <button class="secondary" id="printPdf">Печать / PDF</button>
        </div>
      </div>
      <div class="issue-list">
        ${filtered.length ? filtered.map((item, index) => this.issueCard(item, index + 1)).join('') : '<div class="empty">Ошибки по выбранному фильтру не найдены.</div>'}
      </div>
    `;
  }

  filterButton(key, label) {
    return `<button class="filter ${this.filter === key ? 'active' : ''}" data-filter="${key}" type="button">${escapeHtml(label)}</button>`;
  }

  issueCard(item, index) {
    return `
      <article class="issue ${escapeHtml(item.level)}">
        <div class="issue-head">
          <div>
            <div class="issue-title">${index}. ${escapeHtml(item.message || '')}</div>
            <div class="issue-meta">${escapeHtml(item.location || '')}</div>
          </div>
          <div class="code">${escapeHtml(item.code || '')}</div>
        </div>
        ${item.excerpt ? `<div class="excerpt">${escapeHtml(item.excerpt)}</div>` : ''}
        ${item.recommendation ? `<div class="rec"><b>Как исправить:</b> ${escapeHtml(item.recommendation)}</div>` : ''}
        ${item.gost_ref ? `<div class="issue-meta">${escapeHtml(item.gost_ref)}</div>` : ''}
      </article>
    `;
  }

  downloadJson() {
    if (!this.report) return;
    downloadJson(this.report, `${safeReportFileName(this.file?.name, 'report')}.json`);
  }

  downloadHtml() {
    if (!this.report) return;
    downloadHtmlReport(this.report, this.reportMeta(), `${safeReportFileName(this.file?.name, 'отчет')}.html`);
  }

  printPdf() {
    if (!this.report) return;
    printReport(this.report, this.reportMeta());
  }

  reportMeta() {
    return {
      fileName: this.file?.name || this.doc?.fileName || '',
      title: this.file?.name?.replace(/\.[^.]+$/, '') || '',
      reviewerName: '',
    };
  }

  reset() {
    this.file = null;
    this.doc = null;
    this.report = null;
    this.filter = 'visible';
    this.title = '';
    this.reviewerName = '';
    this.state = { loading: false, error: '', message: '' };
    this.render();
    this.bindEvents();
  }

  $(selector) {
    return this.shadowRoot.querySelector(selector);
  }
}

if (!customElements.get('vkr-gost-checker')) customElements.define('vkr-gost-checker', VkrGostChecker);

async function loadClassicScript(src) {
  if (document.querySelector(`script[data-vkr-src="${src}"]`)) return;
  await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.dataset.vkrSrc = src;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Не удалось загрузить библиотеку: ${src}`));
    document.head.append(script);
  });
}

function formatBytes(bytes = 0) {
  if (!bytes) return '0 Б';
  const units = ['Б', 'КБ', 'МБ', 'ГБ'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / (1024 ** index)).toFixed(index ? 1 : 0)} ${units[index]}`;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
}


  globalThis.VkrGostCheckerLib = Object.freeze({
    version: '3.0.0',
    VkrGostChecker,
    parseDocumentFile,
    parseText,
    parsePdf,
    parseDocx,
    runCheck,
    runAllRules,
    normalizeDocument,
    createTextDocument,
    buildHtmlReport,
    downloadHtmlReport,
    downloadJson,
    printReport,
    safeReportFileName,
  });
})();
