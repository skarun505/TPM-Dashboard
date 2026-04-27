// src/utils/excelParser.js
// Dynamic "fuzzy" Excel importer for TPM Dashboard
// Compatible with OHW Critical Spare Parts workbook and similar layouts.

import * as XLSX from 'xlsx';

// ─────────────────────────────────────────────────────────────────────────────
// 3-A  ALIAS DICTIONARY
// ─────────────────────────────────────────────────────────────────────────────
const KEY_ALIASES = {
  slNo: ['sl.no','sl no','slno','s.no','sno','sr.no','sr no','serial no',
         'serial number','#','item no','item','item #'],
  description: ['description','desc','part description','part name',
                'item description','component','component name','details',
                'part details','spare name'],
  make: ['make','brand','manufacturer','oem','vendor','supplier',
         'make / brand','make/brand','mfr'],
  specification: ['specification','spec','specs','part number','part no',
                  'part#','model','model no','model number','cat no','cat. no',
                  'art no','art. no','part code','item code','material code',
                  'mat code','allison part number','allison store inventory'],
  installedQty: ['installed qty','installed quantity','installed',
                 'qty installed','quantity installed','in use',
                 'no. installed','total installed','qty','quantity'],
  criticalQty: ['critical parts qty','critical qty','critical quantity',
                'spare qty','spare quantity','recommended qty',
                'recommended spare','min spare','minimum spare',
                'buffer qty','safety stock'],
  remarks: ['remarks','remark','notes','note','comments','comment',
            'additional info','info'],
  machineName: ['machine name','machine','assembly','station',
                'sub assembly','sub-assembly','line','area'],
  criticalSpares: ['a – critical spares','a - critical spares',
                   'critical spares','critical','type a','cat a'],
  nonCriticalSpares: ['b – non-critical spares','b - non-critical spares',
                      'non-critical','non critical','type b','cat b'],
  consumables: ['c - consumables','c – consumables','consumables',
                'consumable','type c','cat c'],
};

// ─────────────────────────────────────────────────────────────────────────────
// 3-B  UTILITIES
// ─────────────────────────────────────────────────────────────────────────────

/** Normalise a raw header cell to a lower-case trimmed string. */
const normalise = (v) =>
  v == null ? '' : String(v).trim().toLowerCase().replace(/\s+/g, ' ');

/** Build a reverse lookup: normalisedAlias → standardKey */
function buildAliasMap() {
  const map = {};
  for (const [stdKey, aliases] of Object.entries(KEY_ALIASES)) {
    for (const alias of aliases) map[alias] = stdKey;
  }
  return map;
}
const ALIAS_MAP = buildAliasMap();

/**
 * Scan a list of raw header values and return a mapping:
 *   { colIndex → standardKey }
 */
function detectColumns(headerRow) {
  const mapping = {};
  headerRow.forEach((cell, idx) => {
    const norm = normalise(cell);
    if (ALIAS_MAP[norm]) mapping[idx] = ALIAS_MAP[norm];
  });
  return mapping;
}

/** Return true if a value looks like a positive integer (serial number). */
const isSerialNumber = (v) =>
  v != null && !isNaN(Number(v)) && Number(v) > 0 && Number.isInteger(Number(v));

/** True if an entire row is empty / all-NaN. */
const isEmptyRow = (row) => row.every((c) => c == null || String(c).trim() === '');

// ─────────────────────────────────────────────────────────────────────────────
// 3-C  PER-SHEET PARSER
// ─────────────────────────────────────────────────────────────────────────────
function parseSheet(rows, sheetName) {
  if (!rows || rows.length < 2) return { records: [], sheetTitle: sheetName };

  // Detect sheet title (first non-empty row, usually row 0)
  let sheetTitle = sheetName;
  const firstNonEmpty = rows.find((r) => !isEmptyRow(r));
  if (firstNonEmpty && !isSerialNumber(firstNonEmpty[0])) {
    const candidate = String(firstNonEmpty[0] ?? '').trim();
    if (candidate.length > 3) sheetTitle = candidate;
  }

  // Find header row: first row where ≥2 cells match aliases
  let headerRowIdx = -1;
  let colMap = {};
  for (let i = 0; i < Math.min(rows.length, 10); i++) {
    const candidate = detectColumns(rows[i]);
    if (Object.keys(candidate).length >= 2) {
      headerRowIdx = i;
      colMap = candidate;
      break;
    }
  }

  // Fallback: positional mapping
  if (headerRowIdx === -1) {
    colMap = { 0: 'slNo', 1: 'description', 2: 'make', 3: 'specification',
               4: 'installedQty', 5: 'criticalQty', 6: 'remarks' };
    headerRowIdx = 1;
  }

  const records = [];
  let currentSection = '';

  for (let i = headerRowIdx + 1; i < rows.length; i++) {
    const row = rows[i];
    if (isEmptyRow(row)) continue;

    const slRaw = row[0];

    // Section-header row
    if (!isSerialNumber(slRaw) && slRaw != null && String(slRaw).trim() !== '') {
      const maybeSection = String(slRaw).trim();
      if (maybeSection.length > 1 && isNaN(Number(maybeSection))) {
        currentSection = maybeSection;
        continue;
      }
    }

    if (!isSerialNumber(slRaw)) continue;

    const record = { _sheet: sheetName, _section: currentSection };
    for (const [colIdx, stdKey] of Object.entries(colMap)) {
      const val = row[colIdx];
      record[stdKey] = val == null ? null : String(val).trim() || null;
    }

    record.installedQty = record.installedQty != null
      ? Number(record.installedQty) || null : null;
    record.criticalQty = record.criticalQty != null
      ? Number(record.criticalQty) || null : null;

    records.push(record);
  }

  return { records, sheetTitle };
}

// ─────────────────────────────────────────────────────────────────────────────
// 3-D  SUMMARY SHEET PARSER
// ─────────────────────────────────────────────────────────────────────────────
function parseSummarySheet(rows, sheetName) {
  if (!rows || rows.length < 3) return [];

  let headerRowIdx = -1;
  let colMap = {};
  for (let i = 0; i < Math.min(rows.length, 10); i++) {
    const candidate = detectColumns(rows[i]);
    if (Object.keys(candidate).length >= 2) {
      headerRowIdx = i;
      colMap = candidate;
      break;
    }
  }
  if (headerRowIdx === -1) return [];

  const results = [];
  for (let i = headerRowIdx + 1; i < rows.length; i++) {
    const row = rows[i];
    if (isEmptyRow(row)) continue;
    if (!isSerialNumber(row[0])) continue;

    const rec = { _sheet: sheetName };
    for (const [colIdx, stdKey] of Object.entries(colMap)) {
      rec[stdKey] = row[colIdx] ?? null;
    }
    results.push(rec);
  }
  return results;
}

// ─────────────────────────────────────────────────────────────────────────────
// 3-E  DEDUPLICATION
// ─────────────────────────────────────────────────────────────────────────────
function deduplicateSpares(records) {
  const seen = new Map();
  for (const rec of records) {
    const key = `${normalise(rec.description)}|${normalise(rec.specification)}`;
    if (!seen.has(key)) {
      seen.set(key, { ...rec });
    } else {
      const existing = seen.get(key);
      if (!existing._sheet.includes(rec._sheet)) {
        existing._sheet += `, ${rec._sheet}`;
      }
      if ((rec.criticalQty ?? 0) > (existing.criticalQty ?? 0)) {
        existing.criticalQty = rec.criticalQty;
      }
    }
  }
  return Array.from(seen.values());
}

// ─────────────────────────────────────────────────────────────────────────────
// 3-F  KPI CALCULATIONS
// ─────────────────────────────────────────────────────────────────────────────
function calculateKPIs(spares, summaryData) {
  const totalSpares      = spares.length;
  const criticalCount    = spares.filter((s) => (s.criticalQty ?? 0) > 0).length;
  const nonCritical      = totalSpares - criticalCount;
  const totalInstalledQty = spares.reduce((sum, s) => sum + (s.installedQty ?? 0), 0);
  const totalCriticalQty  = spares.reduce((sum, s) => sum + (s.criticalQty  ?? 0), 0);
  const makeSet = new Set(spares.map((s) => s.make).filter(Boolean));

  const categoryBreakdown = summaryData.length > 0
    ? summaryData.map((row) => ({
        machine:     row.machineName ?? row.slNo ?? 'Unknown',
        critical:    Number(row.criticalSpares    ?? 0),
        nonCritical: Number(row.nonCriticalSpares ?? 0),
        consumables: Number(row.consumables       ?? 0),
      }))
    : [{ machine: 'All Machines', critical: criticalCount, nonCritical, consumables: 0 }];

  return {
    totalSpares,
    criticalSpares: criticalCount,
    nonCriticalSpares: nonCritical,
    totalInstalledQty,
    totalCriticalQty,
    uniqueMakes: makeSet.size,
    criticalRate: totalSpares > 0
      ? Math.round((criticalCount / totalSpares) * 100) : 0,
    categoryBreakdown,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 3-H  CATEGORY EXTRACTORS
// ─────────────────────────────────────────────────────────────────────────────
const _kw = (desc, ...terms) =>
  terms.some((t) => (desc ?? '').toLowerCase().includes(t));

function _extractMotors(spares) {
  return spares.filter((s) => _kw(s.description, 'motor','servo','drive',
    'powerflex','gear box','gearbox','induction'));
}
function _extractHydraulic(spares) {
  return spares.filter((s) => _kw(s.description, 'hydraulic','valve',
    'hose','pressure','filter element','solenoid'));
}
function _extractSensors(spares) {
  return spares.filter((s) => _kw(s.description, 'sensor','proximity',
    'rfid','limit switch','reed switch','barcode','transducer',
    'thermocouple','temperature','flow meter'));
}
function _extractPLC(spares) {
  return spares.filter((s) => _kw(s.description, 'plc','cpu','hmi',
    'i/o module','ethernet','switch','smps','ups','input module',
    'output module','relay','contactor','mcb','mccb','mpcb'));
}

// ─────────────────────────────────────────────────────────────────────────────
// 3-G  MAIN EXPORT
// ─────────────────────────────────────────────────────────────────────────────
export async function parseExcel(fileData) {
  const warnings = [];

  let wb;
  try {
    wb = XLSX.read(fileData, { type: 'array', cellDates: true });
  } catch (err) {
    throw new Error(`Failed to read Excel file: ${err.message}`);
  }

  const sheets      = [];
  const allRaw      = [];
  let   summaryData = [];

  const SKIP_SHEETS = new Set([
    'summary',
    'critical spares- main page',
    'critical spares (2)',
    'sheet1', 'sheet2', 'sheet3', 'sheet4',  // generic placeholder sheets
  ]);

  const SUMMARY_KEYWORDS = ['spare part list', 'summary'];

  for (const sheetName of wb.SheetNames) {
    const normName = sheetName.trim().toLowerCase();
    const ws   = wb.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null });

    sheets.push({ name: sheetName, rowCount: rows.length });

    if (SKIP_SHEETS.has(normName)) {
      // Only warn for known aggregate sheets, not generic blank ones
      if (!['sheet1','sheet2','sheet3','sheet4'].includes(normName)) {
        warnings.push(`Sheet "${sheetName}" skipped (aggregate/duplicate).`);
      }
      continue;
    }

    if (SUMMARY_KEYWORDS.some((kw) => normName.includes(kw))) {
      summaryData = parseSummarySheet(rows, sheetName);
      continue;
    }

    const { records, sheetTitle } = parseSheet(rows, sheetName);
    if (records.length === 0) {
      warnings.push(`Sheet "${sheetName}" yielded 0 records — check structure.`);
    }
    allRaw.push(...records.map((r) => ({ ...r, _sheetTitle: sheetTitle })));
  }

  const spares         = deduplicateSpares(allRaw);
  const criticalSpares = spares.filter((s) => (s.criticalQty ?? 0) > 0);
  const kpis           = calculateKPIs(spares, summaryData);

  return {
    // New data shape
    spares,
    criticalSpares,
    allSparesBySheet: allRaw,
    summaryData,
    sheets,
    kpis,
    warnings,

    // ── Legacy keys for existing dashboard widgets ──────────────────────────
    machines:       [],   // No machine status data in spare-parts workbooks
    maintenance:    [],
    installedItems: spares,
    motorDetails:   _extractMotors(spares),
    hydraulicItems: _extractHydraulic(spares),
    sensorItems:    _extractSensors(spares),
    plcItems:       _extractPLC(spares),

    meta: {
      fileName:        'Uploaded File',
      uploadedAt:      new Date(),
      totalMachines:   spares.length,
      totalBreakdowns: 0,
      totalAttention:  0,
      totalRunning:    0,
      mttrAvg:         0,
      mtbfAvg:         0,
    },
  };
}