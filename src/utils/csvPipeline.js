import Papa from 'papaparse'

/**
 * Strip spreadsheet formula injection prefixes (=, +, -, @, \t, \r)
 * and HTML/script tags from imported text cells.
 */
export function sanitizeCell(value) {
  if (value === null || value === undefined) return ''
  let s = String(value)
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .trim()
  while (s.length > 0 && ['=', '+', '-', '@', '\t', '\r'].includes(s[0])) {
    s = s.slice(1).trimStart()
  }
  return s
}

/**
 * Parse numeric cell safely (returns NaN when blank/non-numeric).
 */
function parseNum(value) {
  if (value === null || value === undefined) return NaN
  const cleaned = String(value).replace(/[₹,\s]/g, '').trim()
  if (!cleaned) return NaN
  return Number(cleaned)
}

/**
 * Convert MM/YYYY or YYYY-MM-DD expiry strings into days from today (approx).
 */
export function daysUntilExpiry(expStr) {
  if (!expStr) return 999
  const raw = String(expStr).trim()
  let d = null
  if (/^\d{2}\/\d{4}$/.test(raw)) {
    const [mm, yyyy] = raw.split('/').map(Number)
    d = new Date(yyyy, mm, 0) // last day of month
  } else if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    d = new Date(raw)
  } else {
    const parsed = new Date(raw)
    if (!Number.isNaN(parsed.getTime())) d = parsed
  }
  if (!d || Number.isNaN(d.getTime())) return 999
  const now = new Date('2026-12-31T00:00:00+05:30')
  return Math.round((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
}

export const TARGET_FIELDS = [
  { key: 'id', label: 'SKU / Code' },
  { key: 'brand', label: 'Brand Name' },
  { key: 'genericSalt', label: 'Generic Salt' },
  { key: 'manufacturer', label: 'Manufacturer' },
  { key: 'category', label: 'Category' },
  { key: 'schedule', label: 'Schedule (Rx/OTC)' },
  { key: 'packSize', label: 'Pack Size' },
  { key: 'batchNo', label: 'Batch No.' },
  { key: 'expiry', label: 'Expiry Date' },
  { key: 'ptr', label: 'PTR (Wholesale)' },
  { key: 'ptc', label: 'PTC (Consumer)' },
  { key: 'mrp', label: 'MRP (Printed)' },
  { key: 'qty', label: 'Stock Qty' },
  { key: 'reorderLevel', label: 'Reorder Level' },
  { key: 'unitsSold30d', label: 'Units Sold (30d)' },
]

const HEADER_SYNONYMS = {
  id: ['sku', 'code', 'item_code', 'itemcode', 'id', 'sku_code'],
  brand: ['brand_name', 'item_name', 'product', 'itemname', 'stock item', 'brand', 'medicine', 'name'],
  genericSalt: ['generic_salt', 'salt_comp', 'molecule', 'alias / salt', 'description', 'salt', 'composition'],
  manufacturer: ['manufacturer', 'company', 'mfr', 'mfg', 'brand_owner'],
  category: ['category', 'dept', 'department', 'group'],
  schedule: ['schedule', 'rx', 'drug_schedule', 'type'],
  packSize: ['pack_size', 'pack', 'packing', 'unit'],
  batchNo: ['batch_no', 'batch', 'batchno', 'lot'],
  expiry: ['expiry_date', 'expiry', 'exp', 'exp_date'],
  ptr: ['ptr', 'p_rate', 'p_rate / ptr', 'purrate', 'std cost', 'wholesale'],
  ptc: ['ptc', 'saleprice', 'counter_price', 'selling_price', 'rate'],
  mrp: ['mrp', 'mrp_amt', 'mrp rate', 'max_retail'],
  qty: ['stock_qty', 'closing_qty', 'currstock', 'stock', 'closing bal', 'qty', 'quantity'],
  reorderLevel: ['reorder_level', 'reorder', 'min_qty', 'min_stock'],
  unitsSold30d: ['units_sold_30d', 'sold_30d', 'monthly_sales', 'units_sold', 'sales_qty'],
}

export function autoMapHeaders(headers = []) {
  const mapping = {}
  const lowerHeaders = headers.map((h) => ({ raw: h, norm: String(h).trim().toLowerCase() }))
  TARGET_FIELDS.forEach(({ key }) => {
    const syns = HEADER_SYNONYMS[key] || [key.toLowerCase()]
    const hit = lowerHeaders.find((h) => syns.includes(h.norm)) ||
      lowerHeaders.find((h) => syns.some((s) => h.norm.includes(s)))
    mapping[key] = hit ? hit.raw : ''
  })
  return mapping
}

const VALID_FORMS = ['blister', 'capsule', 'syrup', 'inhaler', 'pen', 'tube', 'vial', 'box']

function guessForm(packSize, category) {
  const p = String(packSize || '').toLowerCase()
  if (p.includes('capsule')) return 'capsule'
  if (p.includes('syrup') || p.includes('ml') || p.includes('bottle')) return 'syrup'
  if (p.includes('inhaler') || p.includes('doses')) return 'inhaler'
  if (p.includes('pen')) return 'pen'
  if (p.includes('tube') || p.includes('g)') || p.includes('gm') || p.includes('cream') || p.includes('gel')) return 'tube'
  if (p.includes('vial') || p.includes('injection') || category === 'Surgical / ICU') return 'vial'
  if (VALID_FORMS.includes(p)) return p
  return 'blister'
}

function normalizeSchedule(raw) {
  const s = sanitizeCell(raw).toUpperCase()
  if (s.includes('H1')) return 'Sch H1'
  if (s.includes('H') || s.includes('RX')) return 'Sch H'
  return 'OTC'
}

function normalizeStatus(qty, reorder = 20) {
  if (qty <= 0) return 'out_of_stock'
  if (qty <= reorder) return 'low_stock'
  return 'in_stock'
}

export function enrichMedicine(m) {
  const qty = Number(m.stockQty ?? m.qty ?? 0)
  const reorderLevel = Number(m.reorderLevel ?? (m.category === 'Surgical / ICU' || m.category === 'Diabetes' ? 15 : 25))
  const unitsSold30d = Number(m.unitsSold30d ?? Math.max(18, Math.round((qty > 0 ? qty : 50) * 0.65)))
  const ptc = Number(m.ptc ?? m.mrp ?? 0)
  const ptr = Number(m.ptr ?? Number((ptc * 0.82).toFixed(2)))
  const mrp = Number(m.mrp ?? ptc)
  return {
    ...m,
    qty,
    stockQty: qty,
    reorderLevel,
    unitsSold30d,
    ptr,
    ptc,
    mrp,
    expiry: m.expiry || m.expiryDate || '12/2028',
    expiryDate: m.expiryDate || m.expiry || '12/2028',
    monthlyOfflineRevenue: Number((unitsSold30d * ptc).toFixed(2)),
    monthlyGrossMargin: Number((unitsSold30d * Math.max(0, ptc - ptr)).toFixed(2)),
    status: m.status || normalizeStatus(qty, reorderLevel),
    saltGroup: m.saltGroup || String(m.genericSalt || m.brand).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24),
  }
}

export function parseCsvFile(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: 'greedy',
      complete: (res) => {
        const headers = res.meta?.fields || []
        resolve({
          headers,
          rows: res.data || [],
          mapping: autoMapHeaders(headers),
          fileName: file.name,
        })
      },
      error: (err) => reject(err),
    })
  })
}

/**
 * Sanitize + validate every row against UP FSDA & ERP integrity rules.
 * Returns { cleanRows, issues } where every issue has { rowNum, sku, brand, reasons[] }.
 */
export function validateMappedRows(rawRows, mapping) {
  const cleanRows = []
  const issues = []
  const seenKeys = new Set()

  rawRows.forEach((raw, idx) => {
    const rowNum = idx + 2 // CSV header = row 1
    const get = (key) => (mapping[key] ? raw[mapping[key]] : '')

    const id = sanitizeCell(get('id')) || `SKU-${1000 + idx}`
    const brand = sanitizeCell(get('brand'))
    const genericSalt = sanitizeCell(get('genericSalt')) || 'Generic Salt (Verify at Counter)'
    const manufacturer = sanitizeCell(get('manufacturer')) || 'Licensed Indian Mfr'
    const category = sanitizeCell(get('category'))
    const schedule = normalizeSchedule(get('schedule'))
    const packSize = sanitizeCell(get('packSize')) || 'Strip of 10 tablets'
    const batchNo = sanitizeCell(get('batchNo'))
    const expiry = sanitizeCell(get('expiry')) || '12/2028'
    const ptr = parseNum(get('ptr'))
    const ptc = parseNum(get('ptc'))
    const mrp = parseNum(get('mrp'))
    const rawQty = parseNum(get('qty'))
    const reorder = parseNum(get('reorderLevel'))
    const sold = parseNum(get('unitsSold30d'))

    const reasons = []

    if (!brand) reasons.push('Missing Brand Name')
    if (!category) reasons.push('Missing Category')
    if (!batchNo) reasons.push('Missing Batch No.')
    if (Number.isNaN(ptr) || ptr <= 0) reasons.push('Missing / invalid PTR')
    if (Number.isNaN(mrp) || mrp <= 0) reasons.push('Missing / invalid MRP')
    if (Number.isNaN(ptc) || ptc <= 0) reasons.push('Missing / invalid PTC')
    if (!Number.isNaN(ptc) && !Number.isNaN(mrp) && ptc > mrp) {
      reasons.push(`PTC (₹${ptc.toFixed(2)}) exceeds MRP (₹${mrp.toFixed(2)})`)
    }
    if (!Number.isNaN(rawQty) && rawQty < 0) {
      reasons.push(`Negative Stock Qty (${rawQty})`)
    }
    if (Number.isNaN(rawQty)) reasons.push('Missing Stock Qty')

    const dupKey = `${id.toLowerCase()}|${brand.toLowerCase()}`
    if (seenKeys.has(dupKey)) {
      reasons.push(`Duplicate SKU / medicine (${id})`)
    } else if (brand) {
      seenKeys.add(dupKey)
    }

    if (reasons.length > 0) {
      issues.push({
        rowNum,
        sku: id,
        brand: brand || '(blank)',
        reasons,
      })
    } else {
      const qty = Math.round(rawQty)
      const reorderLevel = Number.isNaN(reorder) ? 20 : Math.max(5, Math.round(reorder))
      const unitsSold30d = Number.isNaN(sold) ? Math.max(12, Math.round((qty || 30) * 0.6)) : Math.max(0, Math.round(sold))
      cleanRows.push(
        enrichMedicine({
          id,
          brand,
          strength: '',
          genericSalt,
          manufacturer,
          category,
          form: guessForm(packSize, category),
          packSize,
          schedule,
          batchNo,
          expiry,
          expiryDate: expiry,
          hsn: schedule === 'OTC' ? '30049099' : '30042099',
          ptr: Number(ptr.toFixed(2)),
          ptc: Number(ptc.toFixed(2)),
          mrp: Number(mrp.toFixed(2)),
          qty,
          stockQty: qty,
          reorderLevel,
          unitsSold30d,
          status: normalizeStatus(qty, reorderLevel),
        })
      )
    }
  })

  return { cleanRows, issues }
}

const REAL_TEMPLATES = [
  { brand: 'Pan-D', salt: 'Pantoprazole (40mg) + Domperidone (30mg SR)', mfr: 'Alkem Labs', cat: 'Gastro & Acidity', sch: 'Sch H', pack: 'Strip of 15 capsules', mrp: 215, form: 'capsule' },
  { brand: 'Dolo-650', salt: 'Paracetamol (650mg)', mfr: 'Micro Labs', cat: 'Fever & Pain', sch: 'OTC', pack: 'Strip of 15 tablets', mrp: 33.9, form: 'blister' },
  { brand: 'Telma 40', salt: 'Telmisartan (40mg)', mfr: 'Glenmark', cat: 'Cardiac Care', sch: 'Sch H', pack: 'Strip of 30 tablets', mrp: 249.5, form: 'blister' },
  { brand: 'Glycomet-GP 1', salt: 'Glimepiride (1mg) + Metformin (500mg SR)', mfr: 'USV Pvt Ltd', cat: 'Diabetes', sch: 'Sch H', pack: 'Strip of 15 tablets', mrp: 146, form: 'blister' },
  { brand: 'Augmentin 625', salt: 'Amoxycillin (500mg) + Clavulanic Acid (125mg)', mfr: 'GSK India', cat: 'Antibiotics', sch: 'Sch H', pack: 'Strip of 10 tablets', mrp: 223.4, form: 'blister' },
  { brand: 'Ecosprin 75', salt: 'Aspirin (75mg Gastro-resistant)', mfr: 'USV Pvt Ltd', cat: 'Cardiac Care', sch: 'OTC', pack: 'Strip of 14 tablets', mrp: 6.4, form: 'blister' },
  { brand: 'Shelcal 500', salt: 'Elemental Calcium (500mg) + Vitamin D3', mfr: 'Torrent Pharma', cat: 'Vitamins & Ortho', sch: 'OTC', pack: 'Strip of 15 tablets', mrp: 146.5, form: 'blister' },
  { brand: 'Montair LC', salt: 'Montelukast (10mg) + Levocetirizine (5mg)', mfr: 'Cipla', cat: 'Respiratory', sch: 'Sch H', pack: 'Strip of 15 tablets', mrp: 318, form: 'blister' },
  { brand: 'Rosuvas 10', salt: 'Rosuvastatin (10mg)', mfr: 'Sun Pharma', cat: 'Cardiac Care', sch: 'Sch H', pack: 'Strip of 15 tablets', mrp: 282, form: 'blister' },
  { brand: 'Azee 500', salt: 'Azithromycin (500mg)', mfr: 'Cipla', cat: 'Antibiotics', sch: 'Sch H', pack: 'Strip of 5 tablets', mrp: 132.5, form: 'blister' },
  { brand: 'Calpol 650+', salt: 'Paracetamol (650mg)', mfr: 'GSK India', cat: 'Fever & Pain', sch: 'OTC', pack: 'Strip of 15 tablets', mrp: 34.4, form: 'blister' },
  { brand: 'Foracort 200', salt: 'Budesonide (200mcg) + Formoterol (6mcg)', mfr: 'Cipla', cat: 'Respiratory', sch: 'Sch H', pack: '120 Metered Doses', mrp: 498, form: 'inhaler' },
  { brand: 'Candid-B Cream', salt: 'Clotrimazole (1%) + Beclometasone (0.025%)', mfr: 'Glenmark', cat: 'Dermatology', sch: 'Sch H', pack: 'Tube of 20 g', mrp: 158, form: 'tube' },
  { brand: 'Monocef 1g Vial', salt: 'Ceftriaxone Sodium (1000mg IV/IM)', mfr: 'Alkem Labs', cat: 'Surgical / ICU', sch: 'Sch H1', pack: '1 Sterile Vial + Water', mrp: 72.5, form: 'vial' },
  { brand: 'Pantop-IV 40mg', salt: 'Pantoprazole Sodium (40mg IV)', mfr: 'Lupin', cat: 'Surgical / ICU', sch: 'Sch H', pack: '1 Single-Dose Vial', mrp: 58, form: 'vial' },
  { brand: 'Omez-D Syrup', salt: 'Antacid + Simethicone Oral Suspension', mfr: "Dr. Reddy's", cat: 'Gastro & Acidity', sch: 'OTC', pack: 'Bottle of 170 ml', mrp: 138, form: 'syrup' },
  { brand: 'Neurobion Forte', salt: 'Vitamin B-Complex + Mecobalamin', mfr: 'Lupin', cat: 'Vitamins & Ortho', sch: 'OTC', pack: 'Strip of 30 tablets', mrp: 48.2, form: 'blister' },
  { brand: 'Lantus Pen', salt: 'Insulin Glargine (100 IU/ml)', mfr: 'Abbott India', cat: 'Diabetes', sch: 'Sch H', pack: '3ml Pre-filled Pen', mrp: 718, form: 'pen' },
  { brand: 'Storvas 10', salt: 'Atorvastatin (10mg)', mfr: 'Sun Pharma', cat: 'Cardiac Care', sch: 'Sch H', pack: 'Strip of 15 tablets', mrp: 102, form: 'blister' },
  { brand: 'Telmikind 40', salt: 'Telmisartan (40mg)', mfr: 'Mankind Pharma', cat: 'Cardiac Care', sch: 'Sch H', pack: 'Strip of 15 tablets', mrp: 98, form: 'blister' },
]

const VARIANT_SUFFIXES = ['DS', 'SR', 'XR', 'Forte', 'Plus', 'MD', 'DT', 'OD', 'PR', 'EZ']

/**
 * Generates 5,000 realistic Indian pharmacy rows:
 * - 4,975 valid rows (2 with harmless leading "=" formula prefixes cleaned by sanitizeCell)
 * - 25 deliberate invalid rows (5 PTC > MRP, 5 negative Stock_Qty, 5 blank Batch_No,
 *   5 duplicate SKU, 5 blank Category/PTR)
 * File label: demo_marg_erp_5000_rows.csv
 */
export function generate5000RealisticRows(count = 5000) {
  const headers = [
    'SKU', 'Brand_Name', 'Generic_Salt', 'Manufacturer', 'Category',
    'Schedule', 'Pack_Size', 'Batch_No', 'Expiry_Date',
    'PTR', 'PTC', 'MRP', 'Stock_Qty', 'Reorder_Level', 'Units_Sold_30d',
  ]
  const rows = new Array(count)
  for (let i = 0; i < count; i++) {
    const tpl = REAL_TEMPLATES[i % REAL_TEMPLATES.length]
    const batchGroup = Math.floor(i / REAL_TEMPLATES.length)
    const variant = batchGroup === 0 ? '' : ` ${VARIANT_SUFFIXES[batchGroup % VARIANT_SUFFIXES.length]}-B${String(batchGroup).padStart(3, '0')}`
    const mrp = Number((tpl.mrp * (0.94 + ((i * 7) % 18) * 0.01)).toFixed(2))
    const ptc = Number((mrp * (0.82 + ((i * 5) % 9) * 0.01)).toFixed(2))
    const ptr = Number((ptc * (0.76 + ((i * 3) % 8) * 0.01)).toFixed(2))
    const roll = i % 29
    const qty = roll === 0 ? 0 : roll <= 3 ? 4 + (i % 12) : 28 + ((i * 17) % 210)
    const reorder = tpl.cat === 'Surgical / ICU' || tpl.cat === 'Diabetes' ? 15 : 25
    const mm = String(1 + ((i * 3) % 12)).padStart(2, '0')
    const yyyy = i % 19 === 0 ? 2027 : 2028 + (i % 2)
    rows[i] = {
      SKU: `MED-${String(2000 + i)}`,
      Brand_Name: `${tpl.brand}${variant}`,
      Generic_Salt: tpl.salt,
      Manufacturer: tpl.mfr,
      Category: tpl.cat,
      Schedule: tpl.sch,
      Pack_Size: tpl.pack,
      Batch_No: `${tpl.brand.replace(/[^A-Z]/gi, '').slice(0, 3).toUpperCase()}${26 + (i % 3)}-${String(100 + (i % 899))}`,
      Expiry_Date: `${mm}/${yyyy}`,
      PTR: ptr.toFixed(2),
      PTC: ptc.toFixed(2),
      MRP: mrp.toFixed(2),
      Stock_Qty: String(qty),
      Reorder_Level: String(reorder),
      Units_Sold_30d: String(12 + ((i * 11) % 145)),
    }
  }

  // Inject 2 harmless leading formula characters on valid rows (cleaned automatically by sanitizeCell)
  if (count >= 50) {
    rows[10].Generic_Salt = `=SUM(1+1) ${rows[10].Generic_Salt}`
    rows[25].Manufacturer = `=SUM(1+1) ${rows[25].Manufacturer}`
  }

  // Inject exactly 25 deliberate invalid rows when generating 5,000 rows (5 of each error type)
  if (count >= 5000) {
    const start = 4975
    // 1. 5 rows where PTC > MRP
    for (let k = 0; k < 5; k++) {
      const r = rows[start + k]
      const mrpVal = Number(r.MRP)
      r.PTC = (mrpVal + 25 + k * 4).toFixed(2)
    }
    // 2. 5 rows with negative Stock_Qty
    const negs = [-4, -12, -3, -8, -1]
    for (let k = 0; k < 5; k++) {
      rows[start + 5 + k].Stock_Qty = String(negs[k])
    }
    // 3. 5 rows with blank Batch_No
    for (let k = 0; k < 5; k++) {
      rows[start + 10 + k].Batch_No = ''
    }
    // 4. 5 rows with duplicate SKU (matching valid rows 0..4)
    for (let k = 0; k < 5; k++) {
      rows[start + 15 + k].SKU = rows[k].SKU
      rows[start + 15 + k].Brand_Name = rows[k].Brand_Name
    }
    // 5. 5 rows with blank Category (3) or blank PTR (2)
    for (let k = 0; k < 3; k++) {
      rows[start + 20 + k].Category = ''
    }
    for (let k = 3; k < 5; k++) {
      rows[start + 20 + k].PTR = ''
    }
  }

  return {
    headers,
    rows,
    mapping: autoMapHeaders(headers),
    fileName: `demo_marg_erp_${count}_rows.csv`,
  }
}

export function exportInventoryToCsv(medicines, fileName = 'arogyacare_inventory_export.csv') {
  const data = medicines.map((m) => ({
    SKU: m.id,
    Brand_Name: m.brand,
    Generic_Salt: m.genericSalt,
    Manufacturer: m.manufacturer,
    Category: m.category,
    Schedule: m.schedule,
    Pack_Size: m.packSize,
    Batch_No: m.batchNo,
    Expiry_Date: m.expiry || m.expiryDate,
    PTR: Number(m.ptr).toFixed(2),
    PTC: Number(m.ptc).toFixed(2),
    MRP: Number(m.mrp).toFixed(2),
    Stock_Qty: m.qty ?? m.stockQty ?? 0,
    Reorder_Level: m.reorderLevel ?? 25,
    Units_Sold_30d: m.unitsSold30d ?? 0,
  }))
  const csv = Papa.unparse(data)
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
