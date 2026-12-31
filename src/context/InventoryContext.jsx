import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { INITIAL_MEDICINES } from '../data/medicines'
import { INITIAL_UPLOAD_AUDIT_LOG } from '../data/storeProfile'
import { enrichMedicine } from '../utils/csvPipeline'

const STORAGE_KEY = 'arogyacare_inventory_v1'
const AUDIT_KEY = 'arogyacare_audit_v3'
const STATS_KEY = 'arogyacare_last_upload_stats_v1'

const InventoryContext = createContext(null)

function seedMedicines() {
  return INITIAL_MEDICINES.map((m) => enrichMedicine(m))
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function InventoryProvider({ children }) {
  const [medicines, setMedicines] = useState(() => {
    const saved = loadJSON(STORAGE_KEY, null)
    if (Array.isArray(saved) && saved.length > 0) return saved.map(enrichMedicine)
    return seedMedicines()
  })

  const [auditLog, setAuditLog] = useState(() => loadJSON(AUDIT_KEY, INITIAL_UPLOAD_AUDIT_LOG))
  const [lastUploadStats, setLastUploadStats] = useState(() =>
    loadJSON(STATS_KEY, {
      fileName: 'marg_stock_lko_2026-12-28.csv',
      cleanImported: 22,
      badSkipped: 0,
      timestamp: '2026-12-28T09:42:00+05:30',
    })
  )

  useEffect(() => {
    try {
      // Only persist full dataset if <= 1500 rows (avoid localStorage quota errors on 5,000-row stress test)
      if (medicines.length <= 1500) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(medicines))
      }
    } catch { /* ignore quota */ }
  }, [medicines])

  useEffect(() => {
    try { localStorage.setItem(AUDIT_KEY, JSON.stringify(auditLog)) } catch { /* ignore */ }
  }, [auditLog])

  useEffect(() => {
    try { localStorage.setItem(STATS_KEY, JSON.stringify(lastUploadStats)) } catch { /* ignore */ }
  }, [lastUploadStats])

  const counts = useMemo(
    () =>
      medicines.reduce(
        (acc, m) => {
          acc.total += 1
          if (m.status === 'in_stock') acc.inStock += 1
          else if (m.status === 'low_stock') acc.lowStock += 1
          else acc.outOfStock += 1
          return acc
        },
        { total: 0, inStock: 0, lowStock: 0, outOfStock: 0 }
      ),
    [medicines]
  )

  const updateMedicine = (id, patch) => {
    setMedicines((prev) =>
      prev.map((m) => (m.id === id ? enrichMedicine({ ...m, ...patch }) : m))
    )
  }

  const commitCleanImport = (cleanRows, { fileName, erp, badSkipped = 0, updatedBy }) => {
    const nowIso = new Date().toISOString()
    setMedicines(cleanRows.map(enrichMedicine))
    setLastUploadStats({
      fileName,
      cleanImported: cleanRows.length,
      badSkipped,
      timestamp: nowIso,
    })
    setAuditLog((prev) => [
      {
        id: `AUD-${905 + prev.length}`,
        timestamp: nowIso,
        fileName,
        erp: erp || 'Marg ERP 9+',
        skuCount: cleanRows.length,
        skippedCount: badSkipped,
        updatedBy: updatedBy || 'Arvind Mishra (UPPC-48219-A)',
        status: badSkipped > 0 ? 'verified_with_skips' : 'verified',
      },
      ...prev,
    ])
    return nowIso
  }

  const markAllOut = () => {
    setMedicines((prev) =>
      prev.map((m) => enrichMedicine({ ...m, status: 'out_of_stock', qty: 0, stockQty: 0 }))
    )
  }

  const resetToDefault = () => {
    const seeded = seedMedicines()
    setMedicines(seeded)
    setAuditLog(INITIAL_UPLOAD_AUDIT_LOG)
    setLastUploadStats({
      fileName: 'marg_stock_lko_2026-12-28.csv',
      cleanImported: 22,
      badSkipped: 0,
      timestamp: '2026-12-28T09:42:00+05:30',
    })
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded))
    } catch { /* ignore */ }
  }

  return (
    <InventoryContext.Provider
      value={{
        medicines,
        setMedicines,
        counts,
        auditLog,
        setAuditLog,
        lastUploadStats,
        updateMedicine,
        commitCleanImport,
        markAllOut,
        resetToDefault,
      }}
    >
      {children}
    </InventoryContext.Provider>
  )
}

export function useInventory() {
  const ctx = useContext(InventoryContext)
  if (!ctx) throw new Error('useInventory must be used inside InventoryProvider')
  return ctx
}
