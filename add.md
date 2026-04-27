# Dynamic Excel Importer — Cursor Module (`add.md`)

> **Scope:** Rewrite `src/utils/excelParser.js` so the TPM Dashboard can ingest the
> *Off-Highway Assembly (OHW) Critical Spare Parts* workbook—and any structurally
> similar workbook—without hard-coded sheet names or column headers.

---

## 1. Background — What the Source File Looks Like

The canonical file is **`Critical_spare_list_of_OHW.xlsx`**.

### Sheet inventory (15 sheets)

| Sheet name | Purpose |
|---|---|
| `Critical spares- Main page` | Master consolidated list (488 rows, 7 cols) |
| `Critical spares (2)` | Duplicate/revision of master |
| `Summary` | Machine-level A/B/C spare counts |
| `Charging Pump` | Sub-assembly spare list |
| `Valve Body Sub Assembly LU` | Sub-assembly spare list |
| `Valve Body Sub Assembly MVB` | Sub-assembly spare list |
| `Carrier Sub Assembly` | Sub-assembly spare list |
| `Sub Assy St_1 Brake & High C` | Sub-assembly spare list |
| `Sub Assy St_2 Torque Convert` | Sub-assembly spare list |
| `Sub Assy St_3 Split Line, Oi` | Sub-assembly spare list |
| `Main Assembly` | Main line spare list |
| `Dip & Button Up` | Dip line spare list |
| `Quote Critical spare` | Consolidated quote list (266 rows) |
| `Sheet1` | Overflow / ad-hoc items |
| `Spare part list` | Summary counts by machine & category |

### Canonical column schema (every data sheet)

```
Col 0 → Sl.No          (serial number; numeric or NaN for section-header rows)
Col 1 → Description    (part description)
Col 2 → Make           (brand / manufacturer)
Col 3 → Specification  (part number / spec string)
Col 4 → Installed Qty  (quantity installed on machine)
Col 5 → Critical parts Qty  (recommended spare qty; NaN = not critical)
Col 6 → Remarks / Allison part number / ALLISON STORE INVENTORY
```

### Row anatomy quirks to handle

1. **Row 0** — Sheet title string (e.g. `"Charging Pump Machine Critical spare parts list"`)
2. **Row 1** — Column header row
3. **Section-header rows** — `Sl.No` cell is a string like `"Servo press 15T"`, not a number
4. **Data rows** — `Sl.No` is a positive integer
5. **NaN rows** — entirely empty; skip them

---

## 2. Alias Dictionary

The parser must map any of these raw header variants to our internal standard key:

```js
const KEY_ALIASES = {
  slNo: [
    'sl.no', 'sl no', 'slno', 's.no', 'sno', 'sr.no', 'sr no',
    'serial no', 'serial number', '#', 'item no', 'item', 'item #'
  ],
  description: [
    'description', 'desc', 'part description', 'part name', 'item description',
    'component', 'component name', 'details', 'part details', 'spare name'
  ],
  make: [
    'make', 'brand', 'manufacturer', 'oem', 'vendor', 'supplier',
    'make / brand', 'make/brand', 'mfr'
  ],
  specification: [
    'specification', 'spec', 'specs', 'part number', 'part no', 'part#',
    'model', 'model no', 'model number', 'cat no', 'cat. no', 'art no',
    'art. no', 'part code', 'item code', 'material code', 'mat code',
    'allison part number', 'allison store inventory'
  ],
  installedQty: [
    'installed qty', 'installed quantity', 'installed', 'qty installed',
    'quantity installed', 'in use', 'no. installed', 'total installed',
    'qty', 'quantity'
  ],
  criticalQty: [
    'critical parts qty', 'critical qty', 'critical quantity',
    'spare qty', 'spare quantity', 'recommended qty', 'recommended spare',
    'min spare', 'minimum spare', 'buffer qty', 'safety stock'
  ],
  remarks: [
    'remarks', 'remark', 'notes', 'note', 'comments', 'comment',
    'additional info', 'info'
  ],
  // ── Summary-sheet specific ──────────────────────────────────────────────
  machineName: [
    'machine name', 'machine', 'assembly', 'station', 'sub assembly',
    'sub-assembly', 'line', 'area'
  ],
  criticalSpares: [
    'a – critical spares', 'a - critical spares', 'critical spares',
    'critical', 'type a', 'cat a'
  ],
  nonCriticalSpares: [
    'b – non-critical spares', 'b - non-critical spares',
    'non-critical', 'non critical', 'type b', 'cat b'
  ],
  consumables: [
    'c - consumables', 'c – consumables', 'consumables', 'consumable',
    'type c', 'cat c'
  ]
};
```

---

## 3. Full Rewrite — `src/utils/excelParser.js`

```js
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
 * Any column whose normalised header matches an alias is captured.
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

/**
 * Parse one sheet's 2-D array (rows × cols) into an array of normalised
 * spare-part records.  Handles:
 *   • Title row (row 0) — skipped
 *   • Header row        — auto-detected (first row where ≥2 aliases match)
 *   • Section rows      — Sl.No is a non-numeric label; captured as `section`
 *   • Data rows         — Sl.No is a positive integer
 *
 * Returns { records: [...], sheetTitle: string }
 */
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

  // Fallback: use positional mapping if no aliases matched
  if (headerRowIdx === -1) {
    colMap = { 0: 'slNo', 1: 'description', 2: 'make', 3: 'specification',
               4: 'installedQty', 5: 'criticalQty', 6: 'remarks' };
    headerRowIdx = 1; // assume row 0 = title, row 1 = header
  }

  const records = [];
  let currentSection = '';

  for (let i = headerRowIdx + 1; i < rows.length; i++) {
    const row = rows[i];
    if (isEmptyRow(row)) continue;

    const slRaw = row[0]; // Sl.No is always col-0 in this workbook

    // Section-header row: Sl.No cell is non-numeric text
    if (!isSerialNumber(slRaw) && slRaw != null && String(slRaw).trim() !== '') {
      const maybeSection = String(slRaw).trim();
      // Only treat as section if it looks like a label, not garbage
      if (maybeSection.length > 1 && isNaN(Number(maybeSection))) {
        currentSection = maybeSection;
        continue;
      }
    }

    // Data row
    if (!isSerialNumber(slRaw)) continue; // skip unrecognised rows

    const record = { _sheet: sheetName, _section: currentSection };
    for (const [colIdx, stdKey] of Object.entries(colMap)) {
      const val = row[colIdx];
      record[stdKey] = val == null ? null : String(val).trim() || null;
    }

    // Coerce quantities to numbers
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

/**
 * Parse the "Spare part list" / "Summary" style sheet that has rows like:
 *   Sl.No | Machine Name | A-Critical | B-Non-Critical | C-Consumables
 */
function parseSummarySheet(rows, sheetName) {
  if (!rows || rows.length < 3) return [];

  // Find header row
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

/**
 * Deduplicate spare-part records.
 * Key = description (lower-cased) + specification (lower-cased).
 * When a duplicate is found, keep the one with the higher criticalQty
 * and merge the _sheet field so provenance is preserved.
 */
function deduplicateSpares(records) {
  const seen = new Map();
  for (const rec of records) {
    const key = `${normalise(rec.description)}|${normalise(rec.specification)}`;
    if (!seen.has(key)) {
      seen.set(key, { ...rec });
    } else {
      const existing = seen.get(key);
      // Merge sheet provenance
      if (!existing._sheet.includes(rec._sheet)) {
        existing._sheet += `, ${rec._sheet}`;
      }
      // Keep higher criticalQty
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
  const totalSpares     = spares.length;
  const criticalSpares  = spares.filter((s) => (s.criticalQty ?? 0) > 0).length;
  const nonCritical     = totalSpares - criticalSpares;
  const totalInstalledQty = spares.reduce((sum, s) => sum + (s.installedQty ?? 0), 0);
  const totalCriticalQty  = spares.reduce((sum, s) => sum + (s.criticalQty  ?? 0), 0);

  // Unique makes / manufacturers
  const makeSet = new Set(spares.map((s) => s.make).filter(Boolean));

  // Category breakdown (from summary sheet if available)
  const categoryBreakdown = summaryData.length > 0
    ? summaryData.map((row) => ({
        machine: row.machineName ?? row.slNo ?? 'Unknown',
        critical:    Number(row.criticalSpares    ?? 0),
        nonCritical: Number(row.nonCriticalSpares ?? 0),
        consumables: Number(row.consumables       ?? 0),
      }))
    : [{ machine: 'All Machines', critical: criticalSpares,
         nonCritical: nonCritical, consumables: 0 }];

  return {
    totalSpares,
    criticalSpares,
    nonCriticalSpares: nonCritical,
    totalInstalledQty,
    totalCriticalQty,
    uniqueMakes: makeSet.size,
    criticalRate: totalSpares > 0
      ? Math.round((criticalSpares / totalSpares) * 100) : 0,
    categoryBreakdown,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 3-G  MAIN EXPORT
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Parse an Excel file (ArrayBuffer | File | Uint8Array) and return a
 * normalised data object suitable for the TPM Dashboard.
 *
 * @param {ArrayBuffer|Uint8Array} fileData
 * @returns {Promise<ParsedWorkbook>}
 *
 * @typedef {Object} ParsedWorkbook
 * @property {SparePart[]}       spares          All deduplicated spare parts
 * @property {SparePart[]}       criticalSpares  Filtered: criticalQty > 0
 * @property {SparePart[]}       allSparesBySheet Per-sheet breakdown (raw)
 * @property {SummaryRow[]}      summaryData     From "Spare part list" sheet
 * @property {SheetMeta[]}       sheets          Sheet names + row counts
 * @property {KPIs}              kpis            Calculated KPIs
 * @property {string[]}          warnings        Non-fatal parsing warnings
 */
export async function parseExcel(fileData) {
  const warnings = [];

  // ── Load workbook ──────────────────────────────────────────────────────────
  let wb;
  try {
    wb = XLSX.read(fileData, { type: 'array', cellDates: true });
  } catch (err) {
    throw new Error(`Failed to read Excel file: ${err.message}`);
  }

  const sheets       = [];    // metadata
  const allRaw       = [];    // all parsed records before dedup
  let   summaryData  = [];    // from summary/spare-part-list sheet

  // ── Sheets to SKIP (pure aggregation, not spare lists) ────────────────────
  const SKIP_SHEETS = new Set([
    'summary',
    'critical spares- main page',   // deduplicated version of sub-sheets
    'critical spares (2)',           // duplicate of main page
  ]);

  // ── Summary-style sheet detection keywords ────────────────────────────────
  const SUMMARY_KEYWORDS = ['spare part list', 'summary'];

  for (const sheetName of wb.SheetNames) {
    const normName = sheetName.trim().toLowerCase();

    // Convert sheet to 2-D array (header:1 loses us the title row, so use raw)
    const ws = wb.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null });

    sheets.push({ name: sheetName, rowCount: rows.length });

    // Skip aggregate sheets
    if (SKIP_SHEETS.has(normName)) {
      warnings.push(`Sheet "${sheetName}" skipped (aggregate/duplicate).`);
      continue;
    }

    // Summary / spare-part-list sheet
    if (SUMMARY_KEYWORDS.some((kw) => normName.includes(kw))) {
      summaryData = parseSummarySheet(rows, sheetName);
      continue;
    }

    // Normal spare-part sheet
    const { records, sheetTitle } = parseSheet(rows, sheetName);
    if (records.length === 0) {
      warnings.push(`Sheet "${sheetName}" yielded 0 records — check structure.`);
    }
    allRaw.push(...records.map((r) => ({ ...r, _sheetTitle: sheetTitle })));
  }

  // ── Deduplicate ────────────────────────────────────────────────────────────
  const spares        = deduplicateSpares(allRaw);
  const criticalSpares = spares.filter((s) => (s.criticalQty ?? 0) > 0);

  // ── KPIs ───────────────────────────────────────────────────────────────────
  const kpis = calculateKPIs(spares, summaryData);

  // ── Graceful fallbacks for downstream dashboard arrays ────────────────────
  return {
    spares,
    criticalSpares,
    allSparesBySheet: allRaw,
    summaryData,
    sheets,
    kpis,
    warnings,

    // Legacy keys expected by existing dashboard widgets — safe empty arrays
    // if data could not be extracted from this workbook layout:
    installedItems:   spares,                   // mapped: each spare IS an installed item
    motorDetails:     _extractMotors(spares),   // filtered subset
    hydraulicItems:   _extractHydraulic(spares),
    sensorItems:      _extractSensors(spares),
    plcItems:         _extractPLC(spares),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 3-H  CATEGORY EXTRACTORS  (keyword-based, extend as needed)
// ─────────────────────────────────────────────────────────────────────────────

const _kw = (desc, ...terms) =>
  terms.some((t) => (desc ?? '').toLowerCase().includes(t));

function _extractMotors(spares) {
  return spares.filter((s) => _kw(s.description, 'motor', 'servo', 'drive',
    'powerflex', 'gear box', 'gearbox', 'induction'));
}
function _extractHydraulic(spares) {
  return spares.filter((s) => _kw(s.description, 'hydraulic', 'valve',
    'hose', 'pressure', 'filter element', 'solenoid'));
}
function _extractSensors(spares) {
  return spares.filter((s) => _kw(s.description, 'sensor', 'proximity',
    'rfid', 'limit switch', 'reed switch', 'barcode', 'transducer',
    'thermocouple', 'temperature', 'flow meter'));
}
function _extractPLC(spares) {
  return spares.filter((s) => _kw(s.description, 'plc', 'cpu', 'hmi',
    'i/o module', 'ethernet', 'switch', 'smps', 'ups', 'input module',
    'output module', 'relay', 'contactor', 'mcb', 'mccb', 'mpcb'));
}
```

---

## 4. Dashboard Integration — `src/utils/useDashboardData.js` (new hook)

```js
// src/utils/useDashboardData.js
// Drop-in replacement for any manual data-wiring code.

import { useState, useCallback } from 'react';
import { parseExcel } from './excelParser';

export function useDashboardData() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const loadFile = useCallback(async (file) => {
    setLoading(true);
    setError(null);
    try {
      const buffer = await file.arrayBuffer();
      const parsed = await parseExcel(new Uint8Array(buffer));
      setData(parsed);
      if (parsed.warnings.length > 0) {
        console.warn('[excelParser] warnings:', parsed.warnings);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, loadFile };
}
```

### Andon Board wiring example

```jsx
// In your AndonBoard component:
import { useDashboardData } from '../utils/useDashboardData';

function AndonBoard() {
  const { data, loading, error, loadFile } = useDashboardData();

  if (loading) return <Spinner />;
  if (error)   return <ErrorBanner message={error} />;
  if (!data)   return <FileUploadPrompt onFile={loadFile} />;

  return (
    <>
      <KPICards kpis={data.kpis} />
      <SpareTable rows={data.criticalSpares} />
      <CategoryBreakdown rows={data.kpis.categoryBreakdown} />
    </>
  );
}
```

---

## 5. KPI Card Data Shape

The `kpis` object from the parser maps directly to dashboard widget props:

| KPI field | Type | Description |
|---|---|---|
| `totalSpares` | `number` | Deduplicated spare parts count |
| `criticalSpares` | `number` | Parts where `criticalQty > 0` |
| `nonCriticalSpares` | `number` | Parts where `criticalQty == null/0` |
| `totalInstalledQty` | `number` | Sum of all `Installed Qty` |
| `totalCriticalQty` | `number` | Sum of recommended spare quantities |
| `uniqueMakes` | `number` | Distinct manufacturers |
| `criticalRate` | `number` | `%` of total that are critical |
| `categoryBreakdown` | `Array` | Per-machine A/B/C counts from Summary sheet |

---

## 6. `installedItems` Schema (per record)

Each object in `data.spares` / `data.installedItems`:

```ts
interface SparePart {
  slNo:         string | null;
  description:  string | null;   // part name
  make:         string | null;   // manufacturer
  specification:string | null;   // part number / spec
  installedQty: number | null;
  criticalQty:  number | null;   // null → not marked critical
  remarks:      string | null;
  _sheet:       string;          // source sheet(s), comma-separated if merged
  _section:     string;          // sub-section within sheet (e.g. "Servo press 15T")
  _sheetTitle:  string;          // full title from row-0 of that sheet
}
```

---

## 7. Alias Extension Guide

To support a new column name variant:

1. Open `excelParser.js`
2. Find the relevant standard key in `KEY_ALIASES`
3. Add the new alias string (lower-cased, trimmed)

```js
// Example: "P/N" should map to specification
specification: [
  ...existing aliases...,
  'p/n',   // ← add here
],
```

No other changes are needed — the alias map is rebuilt automatically at module init.

---

## 8. Verification Checklist

Run these steps after applying the changes:

```
□ 1. Upload Critical_spare_list_of_OHW.xlsx
      → spares.length should be ~260-280 (after dedup across 15 sheets)
      → criticalSpares.length should be ~200+
      → kpis.uniqueMakes should be ~30+
      → kpis.categoryBreakdown should have 8 rows (from Spare part list sheet)
      → warnings array should be 2 entries (Main page + Critical spares 2 skipped)

□ 2. Upload a file with wrong sheet names (e.g. "Data", "Sheet2")
      → Parser should still find header rows via alias detection
      → spares array should still populate
      → No crash in dashboard

□ 3. Upload a file with swapped column order (Make before Description)
      → detectColumns() returns correct mapping regardless of order
      → Records populate correctly

□ 4. Upload a blank / empty Excel file
      → No crash; returns empty arrays with a warning
      → Dashboard shows FileUploadPrompt or empty state

□ 5. Confirm legacy arrays are populated:
      → motorDetails → includes Servo Motors, Powerflex drives, Gear boxes
      → hydraulicItems → includes Hydraulic valves, hoses, solenoids
      → sensorItems → includes Proximity sensors, RFID, Barcode scanners
      → plcItems → includes PLC, I/O modules, MCBs, Relays, Ethernet switches
```

---

## 9. Known Data Quirks in Source File

| Quirk | Handled by |
|---|---|
| Row 0 is always the sheet title string | `parseSheet()` skips rows until header detected |
| `Sl.No` column contains section labels (e.g. `"Servo press 15T"`) | `isSerialNumber()` filter; non-numeric rows saved as `_section` |
| `Installed Qty` sometimes contains strings like `"2 meter"` | Coerced with `Number(val) \|\| null` |
| `Critical parts Qty` is blank (NaN) for non-critical items | Preserved as `null`; filtered out in `criticalSpares` |
| Same part appears in multiple sub-assembly sheets | `deduplicateSpares()` merges by `description|specification` key |
| `Critical spares- Main page` duplicates all sub-sheet data | Sheet is skipped; sub-sheets are the authoritative source |
| `Quote Critical spare` sheet is a procurement subset | Included in parse; dedup removes duplicates already in sub-sheets |
| Column 6 has three different names across sheets | All three are aliases for `remarks` / `specification` |