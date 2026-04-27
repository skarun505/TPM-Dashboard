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
 *   • Section rows      — Sl.No is a non-numeric label; captured as