# TPM Dashboard — ADD-ON MODULE
# Feature: Spare Parts Search (Search Spares)
> Add this to your existing TPM Dashboard project
> No changes needed to old files except Sidebar + App.jsx (shown at bottom)

---

## WHAT THIS ADD-ON DOES

- New **"Search Spares"** page in sidebar navigation
- User types any keyword (part name, make, spec, model number)
- Instantly shows matching spare parts from embedded data
- Shows: Description, Make, Specification, Installed Qty, Critical Qty, Allison Store Part No.
- Excel file is **hidden** — data is embedded in code as a JS constant
- Motor specs from Rotating Area also searchable
- Machine filter — filter results by machine name
- Critical parts highlighted separately

---

## ADD-ON FILE 1 — `src/data/sparesData.js`
> This file embeds ALL spare parts data. Excel is hidden from user.

```js
// ============================================================
// OFF HIGHWAY ASSEMBLY LINE — CRITICAL SPARE PARTS DATABASE
// Source: Critical_spare_list_of_OHW.xlsx + Rotating_Area_Motor_Spec.docx
// NOTE: Replace INMSXXXXX with actual Allison Store Part Numbers
// ============================================================

export const MACHINE_LIST = [
  'Main Line Conveyor Assembly (OP10-OP90)',
  'Charging Pump Sub Assembly',
  'Main Valve Body Sub Assembly',
  'Low Valve Body Sub Assembly',
  'Servo Press (2nos)',
  'Oven (3nos)',
  'Freezer (3nos)',
  'Hydraulic Press (2nos)',
  'Dip & Button Up Line',
  'Dubai Test Stand & Oil Filtration Unit',
];

export const SPARE_PARTS = [

  // ─────────────────────────────────────────────
  // CHARGING PUMP SUB ASSEMBLY
  // ─────────────────────────────────────────────
  { id: 1,  machine: 'Charging Pump Sub Assembly', description: '6 Port Ethernet HUB',                    make: 'Murr',               specification: 'Art no: 58822',                  installedQty: 1,  criticalQty: null, allisonPartNo: 'INMSXXXXX', category: 'Electronics' },
  { id: 2,  machine: 'Charging Pump Sub Assembly', description: '8 Port Ethernet HUB',                    make: 'Murr',               specification: 'Art no: 58812',                  installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electronics' },
  { id: 3,  machine: 'Charging Pump Sub Assembly', description: 'PLC',                                    make: 'AB',                 specification: 'Compact Logix 5380',             installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 4,  machine: 'Charging Pump Sub Assembly', description: 'DC Input Module',                        make: 'AB',                 specification: '5069-IB16',                      installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 5,  machine: 'Charging Pump Sub Assembly', description: 'DC Output Module',                       make: 'AB',                 specification: '5069-OB16',                      installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 6,  machine: 'Charging Pump Sub Assembly', description: 'SMPS',                                   make: 'Murr',               specification: 'Art no: 85133 (24V, 5A)',         installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Power Supply' },
  { id: 7,  machine: 'Charging Pump Sub Assembly', description: 'SMPS',                                   make: 'Murr',               specification: 'Art no: 85137 (24V, 20A)',        installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Power Supply' },
  { id: 8,  machine: 'Charging Pump Sub Assembly', description: '8 Channel Relay Board',                  make: 'Omron',              specification: 'AE-08-024D-1-B-C 11100194',     installedQty: 2,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Relay' },
  { id: 9,  machine: 'Charging Pump Sub Assembly', description: 'Relay Base',                             make: 'Omron',              specification: '1065CX',                         installedQty: 2,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Relay' },
  { id: 10, machine: 'Charging Pump Sub Assembly', description: 'Relay',                                  make: 'Omron',              specification: 'MY2N-G-R (24V)',                 installedQty: 2,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Relay' },
  { id: 11, machine: 'Charging Pump Sub Assembly', description: 'MCB',                                    make: 'Siemens',            specification: '5SL42067RC (C6)',                installedQty: 4,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 12, machine: 'Charging Pump Sub Assembly', description: 'MCB',                                    make: 'Siemens',            specification: '5SL41067RC (C6)',                installedQty: 2,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 13, machine: 'Charging Pump Sub Assembly', description: 'MCB',                                    make: 'Siemens',            specification: '5SL41207RC (C20)',               installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 14, machine: 'Charging Pump Sub Assembly', description: 'Red Indicator',                          make: 'Siemens',            specification: '3SB5285-6HC03',                  installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Indicator' },
  { id: 15, machine: 'Charging Pump Sub Assembly', description: 'Tower Lamp',                             make: 'Banner',             specification: 'TL50B-GYRABSZ',                 installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Indicator' },
  { id: 16, machine: 'Charging Pump Sub Assembly', description: 'UPS',                                    make: 'APC',                specification: 'BX11001-IN',                     installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Power Supply' },
  { id: 17, machine: 'Charging Pump Sub Assembly', description: 'Panel Exhaust Fan',                      make: 'Rexnord',            specification: 'EC-1725IR S2WAM',               installedQty: 2,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Mechanical' },
  { id: 18, machine: 'Charging Pump Sub Assembly', description: 'I/O Module Master',                      make: 'Murr',               specification: 'Art no: 54631',                  installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 19, machine: 'Charging Pump Sub Assembly', description: 'I/O Module Slave',                       make: 'Murr',               specification: 'Art no: 59818',                  installedQty: 5,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 20, machine: 'Charging Pump Sub Assembly', description: 'Picking Sensor',                         make: 'Panasonic',          specification: 'NA1-5D',                         installedQty: 32, criticalQty: 5,   allisonPartNo: 'INMSXXXXX', category: 'Sensor' },
  { id: 21, machine: 'Charging Pump Sub Assembly', description: 'HMI',                                    make: 'AB',                 specification: '',                               installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'HMI' },
  { id: 22, machine: 'Charging Pump Sub Assembly', description: 'Barcode Scanner',                        make: 'Keyence',            specification: 'HR-UC2',                         installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'Scanner' },

  // ─────────────────────────────────────────────
  // LOW VALVE BODY SUB ASSEMBLY
  // ─────────────────────────────────────────────
  { id: 30, machine: 'Low Valve Body Sub Assembly', description: '8 Port Ethernet HUB',                   make: 'Murr',               specification: 'Art no: 58812',                  installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electronics' },
  { id: 31, machine: 'Low Valve Body Sub Assembly', description: 'DC Input Module',                       make: 'AB',                 specification: '5069-IB16',                      installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 32, machine: 'Low Valve Body Sub Assembly', description: 'DC Output Module',                      make: 'AB',                 specification: '5069-OB16',                      installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 33, machine: 'Low Valve Body Sub Assembly', description: 'SMPS',                                  make: 'Murr',               specification: 'Art no: 85137 (24V, 20A)',        installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Power Supply' },
  { id: 34, machine: 'Low Valve Body Sub Assembly', description: '8 Channel Relay Board',                 make: 'Omron',              specification: 'AE-08-024D-1-B-C 11100194',     installedQty: 2,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Relay' },
  { id: 35, machine: 'Low Valve Body Sub Assembly', description: 'Relay Base',                            make: 'Omron',              specification: '1065CX',                         installedQty: 2,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Relay' },
  { id: 36, machine: 'Low Valve Body Sub Assembly', description: 'Picking Sensor',                        make: 'Panasonic',          specification: 'NA1-5D',                         installedQty: 160,criticalQty: 5,   allisonPartNo: 'INMSXXXXX', category: 'Sensor' },
  { id: 37, machine: 'Low Valve Body Sub Assembly', description: 'Panel Exhaust Fan',                     make: 'Rexnord',            specification: 'EC-1725IR S2WAM',               installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Mechanical' },
  { id: 38, machine: 'Low Valve Body Sub Assembly', description: 'Work Table Lamp',                       make: 'Luker',              specification: '2 feet',                         installedQty: 5,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },

  // ─────────────────────────────────────────────
  // MAIN VALVE BODY SUB ASSEMBLY
  // ─────────────────────────────────────────────
  { id: 50, machine: 'Main Valve Body Sub Assembly', description: '8 Port Ethernet HUB',                  make: 'Murr',               specification: 'Art no: 58812',                  installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electronics' },
  { id: 51, machine: 'Main Valve Body Sub Assembly', description: 'DC Input Module',                      make: 'AB',                 specification: '5069-IB16',                      installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 52, machine: 'Main Valve Body Sub Assembly', description: 'DC Output Module',                     make: 'AB',                 specification: '5069-OB16',                      installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 53, machine: 'Main Valve Body Sub Assembly', description: 'Picking Sensor',                       make: 'Panasonic',          specification: 'NA1-5D',                         installedQty: 160,criticalQty: 5,   allisonPartNo: 'INMSXXXXX', category: 'Sensor' },
  { id: 54, machine: 'Main Valve Body Sub Assembly', description: '8 Channel Relay Board',                make: 'Omron',              specification: 'AE-08-024D-1-B-C 11100194',     installedQty: 2,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Relay' },
  { id: 55, machine: 'Main Valve Body Sub Assembly', description: 'Panel Exhaust Fan',                    make: 'Rexnord',            specification: 'EC-1725IR S2WAM',               installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Mechanical' },

  // ─────────────────────────────────────────────
  // SERVO PRESS (2NOS)
  // ─────────────────────────────────────────────
  { id: 70, machine: 'Servo Press (2nos)', description: 'MCB 2-pole C10',                                 make: 'C&S',                specification: '2 pole mcb - C10',               installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 71, machine: 'Servo Press (2nos)', description: 'MCB 2-pole C6',                                  make: 'C&S',                specification: '2 pole mcb - C6',                installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 72, machine: 'Servo Press (2nos)', description: 'PLC',                                            make: 'AB',                 specification: 'Compact Logix 5380',             installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 73, machine: 'Servo Press (2nos)', description: 'PLC Power Supply Module',                        make: 'AB',                 specification: '5069-L306ER',                    installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 74, machine: 'Servo Press (2nos)', description: 'DC Input Module',                                make: 'AB',                 specification: '5069-IB16',                      installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 75, machine: 'Servo Press (2nos)', description: 'DC Analog Module',                               make: 'AB',                 specification: '5069-IY4',                       installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 76, machine: 'Servo Press (2nos)', description: 'DC Output Module',                               make: 'AB',                 specification: '5069-OB16',                      installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 77, machine: 'Servo Press (2nos)', description: 'Ethernet Hub',                                   make: 'Murr',               specification: 'Art no: 58820',                  installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'Electronics' },
  { id: 78, machine: 'Servo Press (2nos)', description: 'SMPS',                                           make: 'GIC',                specification: 'PS120W24V',                      installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Power Supply' },
  { id: 79, machine: 'Servo Press (2nos)', description: '8 Channel Relay',                                make: 'Omron',              specification: 'TT-IMRB-08024DIS-C-RL(G)',      installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Relay' },
  { id: 80, machine: 'Servo Press (2nos)', description: 'Signal Conditioner',                             make: 'Gefran',             specification: 'PCIR-A',                         installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'Electronics' },
  { id: 81, machine: 'Servo Press (2nos)', description: 'HMI',                                            make: 'AB',                 specification: '2711R-T7T',                      installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'HMI' },
  { id: 82, machine: 'Servo Press (2nos)', description: 'OPTO Switch',                                    make: 'Banner',             specification: 'STBVP6Q5',                       installedQty: 2,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'Sensor' },
  { id: 83, machine: 'Servo Press (2nos)', description: 'Scanner',                                        make: 'Keyence',            specification: 'HR-X300N',                       installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'Scanner' },
  { id: 84, machine: 'Servo Press (2nos)', description: 'Reed Switch',                                    make: 'Festo',              specification: 'ADVU-32-100-A-P-A',             installedQty: 2,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Sensor' },
  { id: 85, machine: 'Servo Press (2nos)', description: 'Digital Pressure Gauge',                         make: 'Keyence',            specification: 'GP-M400',                        installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'Sensor' },
  { id: 86, machine: 'Servo Press (2nos)', description: 'UCP Bearing',                                    make: 'NTN',                specification: 'P214',                           installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Mechanical' },
  { id: 87, machine: 'Servo Press (2nos)', description: 'Plummer Block Bearing',                          make: 'NBR',                specification: 'SN-516',                         installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Mechanical' },
  { id: 88, machine: 'Servo Press (2nos)', description: 'Gear Box',                                       make: 'SEW Eurodrive',      specification: '130622',                         installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Mechanical' },
  { id: 89, machine: 'Servo Press (2nos)', description: 'Drive',                                          make: 'Siemens',            specification: '6SL3210-5BE22-2CV0',             installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Drive' },
  { id: 90, machine: 'Servo Press (2nos)', description: 'MPCB',                                           make: 'Siemens',            specification: '3VS1300-1NH00',                  installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 91, machine: 'Servo Press (2nos)', description: 'DC Valve',                                       make: 'SMC',                specification: 'SY9220-5DZ-03',                 installedQty: 2,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Pneumatic' },
  { id: 92, machine: 'Servo Press (2nos)', description: 'Pneumatic Cylinder',                             make: 'Festo',              specification: 'DSBG-250-50-PPVA-N3',           installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'Pneumatic' },

  // ─────────────────────────────────────────────
  // HYDRAULIC PRESS (2NOS)
  // ─────────────────────────────────────────────
  { id: 110, machine: 'Hydraulic Press (2nos)', description: 'AC Servo Motor',                            make: 'Mitsubishi Electric', specification: 'HA-LP15K1M4E3-S14, 3Ph, 242V, 41A, 15Kw, 1500rpm', installedQty: 1, criticalQty: null, allisonPartNo: 'INMSXXXXX', category: 'Motor' },
  { id: 111, machine: 'Hydraulic Press (2nos)', description: 'Induction Motor',                           make: 'Innomotics',         specification: 'ILE75030DB323FA4, 3AC, 415V, 1.7A, 0.75Kw, 1445rpm', installedQty: 1, criticalQty: null, allisonPartNo: 'INMSXXXXX', category: 'Motor' },
  { id: 112, machine: 'Hydraulic Press (2nos)', description: 'HMI',                                       make: 'AB',                 specification: '2711P-T7C22D8S',                 installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'HMI' },
  { id: 113, machine: 'Hydraulic Press (2nos)', description: 'I/O Module',                                make: 'Murr',               specification: 'M.no: 59818',                    installedQty: 3,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 114, machine: 'Hydraulic Press (2nos)', description: 'I/O Module Master Link',                    make: 'Murr',               specification: 'M.no: 54631',                    installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 115, machine: 'Hydraulic Press (2nos)', description: 'MCB 4A',                                    make: 'Siemens',            specification: '5SL62047RC',                     installedQty: 3,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 116, machine: 'Hydraulic Press (2nos)', description: 'RCCB',                                      make: 'Siemens',            specification: '5SV4 312-ORC 25A 30mA',          installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 117, machine: 'Hydraulic Press (2nos)', description: 'SMPS',                                      make: 'Murr',               specification: 'Art No: 85137 24VDC 20A',         installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'Power Supply' },
  { id: 118, machine: 'Hydraulic Press (2nos)', description: 'MCCB',                                      make: 'Siemens',            specification: '3VM1010-3ED42-0AA0',             installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 119, machine: 'Hydraulic Press (2nos)', description: 'Safety Relay',                              make: 'Pilz',               specification: 'PNOZ m B0',                      installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Safety' },
  { id: 120, machine: 'Hydraulic Press (2nos)', description: 'Safety Relay',                              make: 'Pilz',               specification: 'PNOZ m EF 16DI',                 installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Safety' },
  { id: 121, machine: 'Hydraulic Press (2nos)', description: 'MPCB',                                      make: 'Siemens',            specification: '3RV2011-1CA10',                  installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 122, machine: 'Hydraulic Press (2nos)', description: 'MPCB',                                      make: 'Siemens',            specification: '3RV2011-1DA10',                  installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 123, machine: 'Hydraulic Press (2nos)', description: '8 Port Ethernet HUB',                       make: 'Murr',               specification: 'Art No: 58812',                  installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'Electronics' },
  { id: 124, machine: 'Hydraulic Press (2nos)', description: '8 Pin Relay',                               make: 'Omron',              specification: 'MY2N-GS',                        installedQty: 12, criticalQty: 3,   allisonPartNo: 'INMSXXXXX', category: 'Relay' },
  { id: 125, machine: 'Hydraulic Press (2nos)', description: '8 Pin Relay Base',                          make: 'Omron',              specification: '1065CX',                         installedQty: 12, criticalQty: 3,   allisonPartNo: 'INMSXXXXX', category: 'Relay' },
  { id: 126, machine: 'Hydraulic Press (2nos)', description: 'Contactor',                                 make: 'Siemens',            specification: '3RH2131-1BB40-8K',               installedQty: 2,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 127, machine: 'Hydraulic Press (2nos)', description: 'Contactor',                                 make: 'Siemens',            specification: '3RT2023-1BB40',                  installedQty: 4,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 128, machine: 'Hydraulic Press (2nos)', description: 'Panel Cooler',                              make: 'Rital',              specification: 'SK3370320',                      installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'Mechanical' },
  { id: 129, machine: 'Hydraulic Press (2nos)', description: 'Servo Drive',                               make: 'Mitsubishi Electric', specification: 'MR-J3-22KA4-LC078',             installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'Drive' },
  { id: 130, machine: 'Hydraulic Press (2nos)', description: 'Limit Switch',                              make: 'Omron',              specification: 'D4V-8108Z',                      installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Sensor' },
  { id: 131, machine: 'Hydraulic Press (2nos)', description: 'Hydraulic Filter Element',                  make: 'Hydroline Product',  specification: 'IFE-50-25-B (25 micron)',         installedQty: 1,  criticalQty: 2,   allisonPartNo: 'INMSXXXXX', category: 'Hydraulic' },
  { id: 132, machine: 'Hydraulic Press (2nos)', description: 'Hydraulic Valve',                           make: 'Rexroth',            specification: 'SV20PA1-4X/M',                  installedQty: 4,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Hydraulic' },
  { id: 133, machine: 'Hydraulic Press (2nos)', description: 'Hydraulic Valve',                           make: 'Rexroth',            specification: 'DBW20B2-5X/200-6EG24N91C4',     installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Hydraulic' },
  { id: 134, machine: 'Hydraulic Press (2nos)', description: 'Hydraulic Valve',                           make: 'Atos',               specification: 'SDHE-0831/2 DC10I',              installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Hydraulic' },
  { id: 135, machine: 'Hydraulic Press (2nos)', description: 'Hydraulic Valve',                           make: 'Yuken',              specification: 'DSG-01-2B2-D24-7007',            installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Hydraulic' },
  { id: 136, machine: 'Hydraulic Press (2nos)', description: 'Hydraulic Hose',                            make: 'Gates',              specification: '1 inch',                         installedQty: 2,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Hydraulic' },

  // ─────────────────────────────────────────────
  // OVEN (3NOS)
  // ─────────────────────────────────────────────
  { id: 160, machine: 'Oven (3nos)', description: 'Temperature Controller',                               make: 'Multispan',          specification: 'WG-E3-00',                       installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Controls' },
  { id: 161, machine: 'Oven (3nos)', description: 'Temperature Controller',                               make: 'Autonics',           specification: 'TK4S',                           installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Controls' },
  { id: 162, machine: 'Oven (3nos)', description: 'HMI',                                                  make: 'AB',                 specification: '2711P-T10C21D8S',                installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'HMI' },
  { id: 163, machine: 'Oven (3nos)', description: 'Selector Switch',                                      make: 'Schneider Electric',  specification: '',                               installedQty: 2,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 164, machine: 'Oven (3nos)', description: 'Emergency Push Button',                                make: 'Schneider Electric',  specification: '',                               installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Safety' },
  { id: 165, machine: 'Oven (3nos)', description: 'NO Element',                                           make: 'Schneider Electric',  specification: 'ZBE-101N',                       installedQty: 6,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 166, machine: 'Oven (3nos)', description: 'NC Element',                                           make: 'Schneider Electric',  specification: 'ZBE-102N',                       installedQty: 4,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 167, machine: 'Oven (3nos)', description: 'MPCB',                                                 make: 'Schneider Electric',  specification: 'GV2ME08',                        installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 168, machine: 'Oven (3nos)', description: 'SMPS',                                                 make: 'Omron',              specification: 'S8VK-T24024',                    installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'Power Supply' },
  { id: 169, machine: 'Oven (3nos)', description: 'PLC',                                                  make: 'AB',                 specification: 'Compact Logix L24ER',            installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 170, machine: 'Oven (3nos)', description: 'Thyristor Power Controller',                           make: 'Autonics',           specification: 'SPR3-450TFF',                    installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Controls' },
  { id: 171, machine: 'Oven (3nos)', description: 'Limit Switch',                                         make: 'Tapperr',            specification: 'TP-CA12-2-Q',                    installedQty: 2,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Sensor' },

  // ─────────────────────────────────────────────
  // MAIN LINE CONVEYOR ASSEMBLY (OP10-OP90)
  // ─────────────────────────────────────────────
  { id: 200, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'CPU',                      make: 'AB',                 specification: '5069-L320ERMS2',                 installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 201, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'DC Input Module',          make: 'AB',                 specification: '5069-IB16',                      installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 202, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'DC Output Module',         make: 'AB',                 specification: '5069-OB16',                      installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 203, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'Managed Switch 16 Port',   make: 'Murr',               specification: 'Art.No: 58826',                  installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electronics' },
  { id: 204, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'Managed Switch 8 Port',    make: 'Murr',               specification: 'Art. No: 58824',                 installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electronics' },
  { id: 205, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'Unmanaged Switch 8 Port',  make: 'AB',                 specification: 'Stratix 2100, 1783-USP8T',       installedQty: 6,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electronics' },
  { id: 206, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'Drive PowerFlex 525',      make: 'AB',                 specification: 'Cat.No: 25B-D6P0N104',           installedQty: 2,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Drive' },
  { id: 207, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'Drive PowerFlex 526',      make: 'AB',                 specification: 'Cat.No: 25B-D1P4N104',           installedQty: 17, criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Drive' },
  { id: 208, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'Conveyor Motor',           make: 'SEW-Eurodrive',      specification: '2HE2073-0414-A00040',            installedQty: 17, criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Motor' },
  { id: 209, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'RFID Antenna Head',        make: 'Balluff',            specification: 'BIS-M-4A7-082-401-07-S4',        installedQty: 16, criticalQty: 2,   allisonPartNo: 'INMSXXXXX', category: 'Sensor' },
  { id: 210, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'Conveyor Proximity Sensor',make: 'Pepperl+Fuchs',     specification: 'NBB15-30GM50-E2-V1',             installedQty: 30, criticalQty: 5,   allisonPartNo: 'INMSXXXXX', category: 'Sensor' },
  { id: 211, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'M18 Proximity Sensor',     make: 'Pepperl+Fuchs',     specification: 'NBB5-18GM50-E2-V1',              installedQty: 4,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Sensor' },
  { id: 212, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'Direction Control Valve',  make: 'Rexroth',            specification: '4WE6J6X/EG24N9K4',              installedQty: 6,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Hydraulic' },
  { id: 213, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'Solenoid Valve',           make: 'SMC',                specification: 'SY5220-5DZ-61-F2',              installedQty: 26, criticalQty: 4,   allisonPartNo: 'INMSXXXXX', category: 'Pneumatic' },
  { id: 214, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'Pallet Stopper Cylinder',  make: 'SMC',                specification: 'CDQ2A32-40DMZM',                installedQty: 26, criticalQty: 2,   allisonPartNo: 'INMSXXXXX', category: 'Pneumatic' },
  { id: 215, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'Foot Switch',              make: 'Sibass Electric',    specification: 'SE-FS-LT6H',                    installedQty: 6,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 216, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'Pressure Transducer',      make: 'Setra',              specification: '3100C10CPG089',                  installedQty: 12, criticalQty: 2,   allisonPartNo: 'INMSXXXXX', category: 'Sensor' },
  { id: 217, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'Solenoid Valve',           make: 'ASCO',               specification: 'CAT NO: 8321G001',              installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Pneumatic' },
  { id: 218, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'Flow Meter',               make: 'Hydraulic',          specification: 'LT300-FM-S-S-6',                installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'Hydraulic' },
  { id: 219, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'MPCB',                     make: 'Siemens',            specification: '3VS1300-1MK00',                  installedQty: 7,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 220, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'Contactor',                make: 'Siemens',            specification: '3RT2016-1BB41',                  installedQty: 9,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 221, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'Relay Board 8 Channel',    make: 'Omron',              specification: 'Art. No: 11100294',              installedQty: 4,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Relay' },

  // ─────────────────────────────────────────────
  // DUBAI TEST STAND & OIL FILTRATION UNIT
  // ─────────────────────────────────────────────
  { id: 250, machine: 'Dubai Test Stand & Oil Filtration Unit', description: 'Contactor',                 make: 'Metasol',            specification: 'MC-185a',                        installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 251, machine: 'Dubai Test Stand & Oil Filtration Unit', description: 'MCB 2-pole',                make: 'Schneider Electric', specification: 'A9N2p06c',                       installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 252, machine: 'Dubai Test Stand & Oil Filtration Unit', description: 'Temperature Controller',    make: 'Red Line',           specification: 'T4810155 05123',                 installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Controls' },
  { id: 253, machine: 'Dubai Test Stand & Oil Filtration Unit', description: 'MCB',                       make: 'Siemens',            specification: '5SL64257RC',                     installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 254, machine: 'Dubai Test Stand & Oil Filtration Unit', description: 'SMPS',                      make: 'MeanWell',           specification: 'EDR-120-24',                     installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Power Supply' },
  { id: 255, machine: 'Dubai Test Stand & Oil Filtration Unit', description: 'Digital Input',             make: 'AB',                 specification: '5069-IB16',                      installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 256, machine: 'Dubai Test Stand & Oil Filtration Unit', description: 'Digital Output',            make: 'AB',                 specification: '5069-OB16',                      installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 257, machine: 'Dubai Test Stand & Oil Filtration Unit', description: '8 Channel Relay Board',     make: 'Omron',              specification: 'AE-08-024D-1-B-C',              installedQty: 2,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Relay' },
  { id: 258, machine: 'Dubai Test Stand & Oil Filtration Unit', description: 'Ethernet Port',             make: 'Fyber',              specification: 'FYA-82FG',                       installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electronics' },
  { id: 259, machine: 'Dubai Test Stand & Oil Filtration Unit', description: 'Ball Valve 2 inch',         make: '',                   specification: '2 inch',                         installedQty: 3,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Hydraulic' },
  { id: 260, machine: 'Dubai Test Stand & Oil Filtration Unit', description: 'Ball Valve 1.5 inch',       make: 'Zoloto',             specification: '1.5 inch',                       installedQty: 2,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Hydraulic' },
  { id: 261, machine: 'Dubai Test Stand & Oil Filtration Unit', description: 'Zero Speed Sensor',         make: '',                   specification: 'Part No: 12902',                 installedQty: 2,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Sensor' },
  { id: 262, machine: 'Dubai Test Stand & Oil Filtration Unit', description: 'Pneumatic Cylinder Stall Brake', make: 'Norgren',       specification: 'DC/92080/M/4.000',               installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'Pneumatic' },
  { id: 263, machine: 'Dubai Test Stand & Oil Filtration Unit', description: 'Ethernet Switch 5 Port',    make: 'Sixnet',             specification: 'SL-5ES-1',                       installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'Electronics' },
  { id: 264, machine: 'Dubai Test Stand & Oil Filtration Unit', description: 'Step Down Transformer',     make: 'HPS Hammond',        specification: 'Cat No: 194732',                 installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 265, machine: 'Dubai Test Stand & Oil Filtration Unit', description: 'Hydraulic Hose 1 inch',     make: 'Parker',             specification: '1 inch hose dixon quick coupling both end, 2m', installedQty: 2, criticalQty: 2, allisonPartNo: 'INMSXXXXX', category: 'Hydraulic' },

  // ─────────────────────────────────────────────
  // FREEZER (3NOS)
  // NOTE: Freezer spare parts list not provided in Excel.
  // Common industrial freezer parts added as placeholders.
  // Client to update specifications and Allison Part Numbers.
  // ─────────────────────────────────────────────
  { id: 270, machine: 'Freezer (3nos)', description: 'Temperature Controller',                            make: 'Autonics',           specification: 'TK4S',                           installedQty: 3,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Controls' },
  { id: 271, machine: 'Freezer (3nos)', description: 'Compressor',                                        make: 'TBD',                specification: 'To be updated by client',         installedQty: 3,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Mechanical' },
  { id: 272, machine: 'Freezer (3nos)', description: 'Condenser Fan Motor',                               make: 'TBD',                specification: 'To be updated by client',         installedQty: 3,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Motor' },
  { id: 273, machine: 'Freezer (3nos)', description: 'Evaporator Fan Motor',                              make: 'TBD',                specification: 'To be updated by client',         installedQty: 3,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Motor' },
  { id: 274, machine: 'Freezer (3nos)', description: 'Thermostat',                                        make: 'TBD',                specification: 'To be updated by client',         installedQty: 3,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Controls' },
  { id: 275, machine: 'Freezer (3nos)', description: 'Expansion Valve',                                   make: 'TBD',                specification: 'To be updated by client',         installedQty: 3,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Mechanical' },
  { id: 276, machine: 'Freezer (3nos)', description: 'Refrigerant Filter Dryer',                          make: 'TBD',                specification: 'To be updated by client',         installedQty: 3,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Mechanical' },
  { id: 277, machine: 'Freezer (3nos)', description: 'High / Low Pressure Switch',                        make: 'TBD',                specification: 'To be updated by client',         installedQty: 3,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Sensor' },
  { id: 278, machine: 'Freezer (3nos)', description: 'SMPS',                                              make: 'TBD',                specification: 'To be updated by client',         installedQty: 3,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Power Supply' },
  { id: 279, machine: 'Freezer (3nos)', description: 'MCB',                                               make: 'TBD',                specification: 'To be updated by client',         installedQty: 3,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 280, machine: 'Freezer (3nos)', description: 'Contactor',                                         make: 'TBD',                specification: 'To be updated by client',         installedQty: 3,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 281, machine: 'Freezer (3nos)', description: 'Door Gasket Seal',                                  make: 'TBD',                specification: 'To be updated by client',         installedQty: 3,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Mechanical' },
  { id: 282, machine: 'Freezer (3nos)', description: 'Temperature Sensor / PT100',                        make: 'TBD',                specification: 'To be updated by client',         installedQty: 3,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Sensor' },
  { id: 283, machine: 'Freezer (3nos)', description: 'Relay',                                             make: 'TBD',                specification: 'To be updated by client',         installedQty: 3,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Relay' },
  { id: 284, machine: 'Freezer (3nos)', description: 'Tower Lamp',                                        make: 'TBD',                specification: 'To be updated by client',         installedQty: 3,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'Indicator' },
  { id: 285, machine: 'Freezer (3nos)', description: 'Emergency Push Button',                             make: 'TBD',                specification: 'To be updated by client',         installedQty: 3,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Safety' },
  { id: 286, machine: 'Freezer (3nos)', description: 'Solenoid Valve (Refrigerant)',                      make: 'TBD',                specification: 'To be updated by client',         installedQty: 3,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Pneumatic' },

  // ─────────────────────────────────────────────
  // DIP & BUTTON UP LINE
  // ─────────────────────────────────────────────
  { id: 290, machine: 'Dip & Button Up Line', description: 'PLC',                                         make: 'AB',                 specification: 'Compact Logix 5380',             installedQty: 1,  criticalQty: null,allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 291, machine: 'Dip & Button Up Line', description: 'DC Input Module',                             make: 'AB',                 specification: '5069-IB16',                      installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 292, machine: 'Dip & Button Up Line', description: 'DC Output Module',                            make: 'AB',                 specification: '5069-OB16',                      installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'PLC' },
  { id: 293, machine: 'Dip & Button Up Line', description: 'SMPS',                                        make: 'Murr',               specification: 'Art no: 85137 (24V, 20A)',        installedQty: 1,  criticalQty: 2,   allisonPartNo: 'INMSXXXXX', category: 'Power Supply' },
  { id: 294, machine: 'Dip & Button Up Line', description: 'MCCB',                                        make: 'Siemens',            specification: '3VM1010-3ED42-0AA0',             installedQty: 1,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 295, machine: 'Dip & Button Up Line', description: '8 Pin Relay',                                 make: 'Omron',              specification: 'MY2N-GS',                        installedQty: 12, criticalQty: 3,   allisonPartNo: 'INMSXXXXX', category: 'Relay' },
  { id: 296, machine: 'Dip & Button Up Line', description: 'Contactor',                                   make: 'Siemens',            specification: '3RT2023-1BB40',                  installedQty: 4,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Electrical' },
  { id: 297, machine: 'Dip & Button Up Line', description: 'Hydraulic Valve',                             make: 'Rexroth',            specification: 'SV20PA1-4X/M',                  installedQty: 4,  criticalQty: 1,   allisonPartNo: 'INMSXXXXX', category: 'Hydraulic' },

  // ─────────────────────────────────────────────
  // ROTATING AREA MOTOR SPECS (from DOCX)
  // ─────────────────────────────────────────────
  { id: 300, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'Turn Table Motor — 3Ph Induction Motor', make: 'SEW Eurodrive', specification: 'M.no 2HE2083-0414-A00042, 415V, 1.7A, 0.75Kw, 1HP, 1415rpm, Brake 400V', installedQty: 4, criticalQty: 1, allisonPartNo: 'INMSXXXXX', category: 'Motor' },
  { id: 301, machine: 'Main Line Conveyor Assembly (OP10-OP90)', description: 'Turn Table Motor — 3Ph Induction Motor 1.5HP', make: 'SEW Eurodrive', specification: 'M.no 2HE2090-0414-A00011, 415V, 1.7A, 1.1Kw, 1.5HP, 1430rpm, Brake 400V', installedQty: 1, criticalQty: 1, allisonPartNo: 'INMSXXXXX', category: 'Motor' },
];

// ─────────────────────────────────────────────
// SPARE PARTS SUMMARY (for dashboard KPI)
// ─────────────────────────────────────────────
export const SPARES_SUMMARY = [
  { machine: 'Main Line', criticalSpares: 23, nonCritical: 35, consumables: 19 },
  { machine: 'Charging Pump Sub Assembly', criticalSpares: 8, nonCritical: 22, consumables: 6 },
  { machine: 'Main Valve Body Sub Assembly', criticalSpares: 7, nonCritical: 21, consumables: 4 },
  { machine: 'Low Valve Body Sub Assembly', criticalSpares: 8, nonCritical: 27, consumables: 6 },
  { machine: 'Servo Press (2nos)', criticalSpares: 31, nonCritical: 73, consumables: 5 },
  { machine: 'Oven (3nos)', criticalSpares: 12, nonCritical: 21, consumables: 6 },
  { machine: 'Freezer (3nos)', criticalSpares: 9, nonCritical: 16, consumables: 0 },
  { machine: 'Hydraulic Press (2nos)', criticalSpares: 29, nonCritical: 72, consumables: 8 },
  { machine: 'Dip & Button Up Line', criticalSpares: 7, nonCritical: 19, consumables: 2 },
  { machine: 'Dubai Test Stand & Oil Filtration Unit', criticalSpares: 22, nonCritical: 36, consumables: 12 },
];
```

---

## ADD-ON FILE 2 — `src/pages/SpareSearch.jsx`
> Main search page — only search UI shown, data hidden

```jsx
import { useState, useRef, useEffect } from 'react';
import { Search, X, Filter, Package, ChevronDown, AlertCircle, CheckCircle } from 'lucide-react';
import { SPARE_PARTS, MACHINE_LIST } from '../data/sparesData';

const CATEGORIES = ['All', ...new Set(SPARE_PARTS.map(p => p.category))].sort();

const highlight = (text = '', query = '') => {
  if (!query || !text) return text;
  const parts = String(text).split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase()
      ? <mark key={i} style={{ background: '#fbbf24', color: '#0f1117', borderRadius: 2, padding: '0 2px' }}>{part}</mark>
      : part
  );
};

export default function SpareSearch() {
  const [query, setQuery]         = useState('');
  const [machine, setMachine]     = useState('All');
  const [category, setCategory]   = useState('All');
  const [criticalOnly, setCritical] = useState(false);
  const [results, setResults]     = useState([]);
  const [searched, setSearched]   = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const inputRef = useRef(null);

  // Auto focus on load
  useEffect(() => { inputRef.current?.focus(); }, []);

  // Real-time search (debounced)
  useEffect(() => {
    const t = setTimeout(() => {
      if (!query.trim() && machine === 'All' && category === 'All' && !criticalOnly) {
        setResults([]); setSearched(false); return;
      }
      const q = query.toLowerCase().trim();
      const filtered = SPARE_PARTS.filter(p => {
        const matchQuery = !q || [
          p.description, p.make, p.specification, p.allisonPartNo, p.category
        ].some(f => String(f || '').toLowerCase().includes(q));
        const matchMachine  = machine === 'All' || p.machine === machine;
        const matchCategory = category === 'All' || p.category === category;
        const matchCritical = !criticalOnly || (p.criticalQty && p.criticalQty > 0);
        return matchQuery && matchMachine && matchCategory && matchCritical;
      });
      setResults(filtered);
      setSearched(true);
    }, 180);
    return () => clearTimeout(t);
  }, [query, machine, category, criticalOnly]);

  const clearAll = () => {
    setQuery(''); setMachine('All'); setCategory('All'); setCritical(false);
    setResults([]); setSearched(false);
    inputRef.current?.focus();
  };

  const selectCls = "bg-card border border-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-blue appearance-none";

  return (
    <div className="fade-in max-w-5xl mx-auto">

      {/* Header */}
      <div className="text-center mb-8">
        <div className="w-14 h-14 bg-blue/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Package size={28} className="text-blue" />
        </div>
        <h1 className="text-xl font-semibold text-white">Search Spare Parts</h1>
        <p className="text-slate-500 text-sm mt-1">
          OHW Assembly Line — {SPARE_PARTS.length} parts indexed across {MACHINE_LIST.length} machines
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative mb-4">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          ref={inputRef}
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search by part name, make, model number, specification..."
          className="w-full bg-card border-2 border-border rounded-xl pl-12 pr-12 py-4 text-white text-base placeholder-slate-500 focus:outline-none focus:border-blue transition-colors"
        />
        {query && (
          <button onClick={() => setQuery('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
            <X size={18} />
          </button>
        )}
      </div>

      {/* Filter Toggle */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={() => setShowFilters(f => !f)}
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-white bg-card border border-border rounded-lg px-3 py-2 transition-colors">
          <Filter size={14} />
          Filters
          <ChevronDown size={14} className={`transition-transform ${showFilters ? 'rotate-180' : ''}`} />
        </button>

        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm text-slate-400 cursor-pointer select-none">
            <input type="checkbox" checked={criticalOnly} onChange={e => setCritical(e.target.checked)}
              className="w-4 h-4 accent-yellow rounded" />
            <span className="text-yellow">Critical Parts Only</span>
          </label>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-card border border-border rounded-xl p-4 mb-4 grid grid-cols-1 sm:grid-cols-2 gap-4 fade-in">
          <div>
            <label className="block text-xs text-slate-500 mb-1.5">Filter by Machine</label>
            <div className="relative">
              <select value={machine} onChange={e => setMachine(e.target.value)} className={`${selectCls} w-full pr-8`}>
                <option value="All">All Machines</option>
                {MACHINE_LIST.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1.5">Filter by Category</label>
            <div className="relative">
              <select value={category} onChange={e => setCategory(e.target.value)} className={`${selectCls} w-full pr-8`}>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </div>
        </div>
      )}

      {/* Results Count */}
      {searched && (
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm text-slate-400">
            {results.length === 0
              ? 'No parts found'
              : <><span className="text-white font-semibold">{results.length}</span> part{results.length !== 1 ? 's' : ''} found</>
            }
            {query && <span className="text-slate-600"> for "{query}"</span>}
          </p>
          <button onClick={clearAll} className="text-xs text-blue hover:underline">Clear all</button>
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-2">
          {results.map(part => (
            <div key={part.id}
              className="bg-card border border-border rounded-xl p-4 hover:border-blue/40 transition-colors">
              <div className="flex flex-wrap items-start justify-between gap-3">

                {/* Left */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <p className="text-white font-semibold text-sm">{highlight(part.description, query)}</p>
                    {part.criticalQty > 0 && (
                      <span className="text-[10px] bg-yellow-dim text-yellow px-2 py-0.5 rounded-full font-bold">CRITICAL</span>
                    )}
                    <span className="text-[10px] bg-blue/10 text-blue px-2 py-0.5 rounded-full">{part.category}</span>
                  </div>
                  <p className="text-xs text-slate-400 mb-0.5">
                    <span className="text-slate-500">Make: </span>{highlight(part.make, query) || '—'}
                    {part.specification && <> &nbsp;|&nbsp; <span className="text-slate-500">Spec: </span>{highlight(part.specification, query)}</>}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{part.machine}</p>
                </div>

                {/* Right — Allison Part No + Qty */}
                <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                  <div className="bg-secondary border border-border rounded-lg px-3 py-2 text-right">
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">Allison Store Part No.</p>
                    <p className={`text-sm font-mono font-bold ${part.allisonPartNo === 'INMSXXXXX' ? 'text-slate-500' : 'text-green'}`}>
                      {highlight(part.allisonPartNo, query)}
                    </p>
                  </div>
                  <div className="flex gap-3 text-xs text-slate-500">
                    <span>Installed: <span className="text-white">{part.installedQty}</span></span>
                    {part.criticalQty && <span>Critical Qty: <span className="text-yellow">{part.criticalQty}</span></span>}
                  </div>
                </div>

              </div>
            </div>
          ))}
        </div>
      )}

      {/* No Results */}
      {searched && results.length === 0 && (
        <div className="text-center py-16">
          <AlertCircle size={40} className="text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 font-medium">No spare parts found</p>
          <p className="text-slate-600 text-sm mt-1">Try a different keyword or clear filters</p>
          <button onClick={clearAll} className="mt-4 px-4 py-2 bg-blue text-white text-sm rounded-lg">Clear Search</button>
        </div>
      )}

      {/* Empty State */}
      {!searched && (
        <div className="text-center py-16 text-slate-600">
          <Package size={40} className="mx-auto mb-3 opacity-30" />
          <p className="text-sm">Start typing to search spare parts</p>
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-lg mx-auto">
            {['PLC', 'Relay', 'Hydraulic Valve', 'SMPS', 'Proximity Sensor', 'Contactor', 'HMI', 'Motor'].map(s => (
              <button key={s} onClick={() => setQuery(s)}
                className="bg-card border border-border rounded-lg px-3 py-2 text-xs text-slate-400 hover:text-blue hover:border-blue transition-colors">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
```

---

## ADD-ON FILE 3 — Edit `src/components/layout/Sidebar.jsx`
> Add ONE new nav item. Find the navItems array and add this entry:

```js
// ADD this inside the navItems array (after Alerts entry):
{ to: '/spares', icon: Package, label: 'Search Spares', shortcut: 'Alt+9' },
```

> Also add `Package` to the lucide-react import at the top:
```js
import {
  LayoutDashboard, Monitor, Settings2, AlertTriangle, CalendarClock,
  BarChart3, Bell, Users, Settings, LogOut, ChevronLeft, ChevronRight,
  Factory, Package   // ← add Package here
} from 'lucide-react';
```

---

## ADD-ON FILE 4 — Edit `src/App.jsx`
> Add ONE new route. Find the Routes block and add:

```jsx
// Add this import at the top:
import SpareSearch from './pages/SpareSearch';

// Add this inside <Routes>:
<Route path="/spares" element={<SpareSearch />} />
```

---

## ADD-ON FILE 5 — Edit `src/hooks/useShortcuts.js`
> Add Alt+9 shortcut. Find the Navigation section and add:

```js
if (alt && key === '9') { e.preventDefault(); navigate('/spares'); }
```

> Also add to SHORTCUT_LIST:
```js
{ keys: 'Alt+9', desc: 'Search Spares' },
```

---

## HOW TO UPDATE ALLISON PART NUMBERS

In `src/data/sparesData.js`, find each part and replace `'INMSXXXXX'` with the actual part number:

```js
// BEFORE:
{ id: 2, description: '8 Port Ethernet HUB', allisonPartNo: 'INMSXXXXX', ... }

// AFTER:
{ id: 2, description: '8 Port Ethernet HUB', allisonPartNo: 'INMS00142', ... }
```

Once real part numbers are filled in, they show in **green** in search results.
`INMSXXXXX` shows in gray (pending).

---

## SUMMARY — Files to Create / Edit

| Action | File |
|---|---|
| ✅ CREATE | `src/data/sparesData.js` |
| ✅ CREATE | `src/pages/SpareSearch.jsx` |
| ✏️ EDIT   | `src/components/layout/Sidebar.jsx` — add Package import + nav item |
| ✏️ EDIT   | `src/App.jsx` — add import + Route |
| ✏️ EDIT   | `src/hooks/useShortcuts.js` — add Alt+9 |

**Total: 2 new files + 3 small edits. No existing logic changed.**

---

*TPM Dashboard Add-On v1.1 | Subix Build | Allison Transmission — OHW Line Spares*