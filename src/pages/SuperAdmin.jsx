import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ShieldAlert,
  CheckCircle2,
  Building2,
  MessageSquare,
  Smartphone,
  ArrowLeft,
  IndianRupee,
  Clock,
  Store,
  Globe,
  CalendarClock,
} from 'lucide-react'
import { SUPER_ADMIN_STORES, ANNUAL_PLAN_TIERS } from '../data/storeProfile'
import { RollingNumber } from '../components/MotionPrimitives'

const SUBDOMAIN_MAP = {
  'STR-LKO-01': 'arogyacare-lko.upfsda-portal.in',
  'STR-LKO-02': 'janta-medical-kgmu.upfsda-portal.in',
  'STR-KNP-01': 'swasthya-kendra-knp.upfsda-portal.in',
  'STR-VNS-01': 'kashi-lifecare-vns.upfsda-portal.in',
  'STR-PRY-01': 'sangam-medicos-pry.upfsda-portal.in',
  'STR-AGR-01': 'taj-health-agra.upfsda-portal.in',
}

const RENEWAL_MAP = {
  'STR-LKO-01': { licenceExp: '31 Mar 2029', subExp: '14 Oct 2027', state: 'active' },
  'STR-LKO-02': { licenceExp: '18 Feb 2027', subExp: '05 Jan 2027', state: 'soon' },
  'STR-KNP-01': { licenceExp: '12 Nov 2028', subExp: '19 Aug 2027', state: 'active' },
  'STR-VNS-01': { licenceExp: '30 Jan 2027', subExp: '28 Dec 2026', state: 'urgent' },
  'STR-PRY-01': { licenceExp: '22 Sep 2029', subExp: '11 Nov 2027', state: 'active' },
  'STR-AGR-01': { licenceExp: '07 Apr 2028', subExp: '10 Feb 2027', state: 'soon' },
}

export function SuperAdmin({ onNotify }) {
  const [remindedIds, setRemindedIds] = useState({})

  const stats = useMemo(() => {
    const total = SUPER_ADMIN_STORES.length
    const overdue = SUPER_ADMIN_STORES.filter((s) => s.lastSyncedDaysAgo >= 6).length
    const compliant = total - overdue
    const arr = SUPER_ADMIN_STORES.reduce((sum, s) => sum + s.annualFee, 0)
    return { total, overdue, compliant, arr }
  }, [])

  const triggerReminder = (storeItem, channel) => {
    setRemindedIds((prev) => ({
      ...prev,
      [storeItem.id]: `${channel} sent`,
    }))
    onNotify?.(`Simulated ${channel} compliance nudge sent to ${storeItem.name} (${storeItem.ownerPhone}).`)
  }

  return (
    <main className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A5C61] hover:underline mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Store Admin
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            Agency Super-Admin Console
          </h1>
          <p className="text-xs sm:text-[13px] text-[#475569] mt-0.5">
            Multi-tenant UP FSDA monitor with subdomain previews, 6+ day overdue alerts &amp; renewal/expiry tracker.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] text-xs font-bold self-start">
          <Building2 className="w-3.5 h-3.5" />
          Multi-Tenant SaaS Preview
        </span>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: 'Onboarded Stores', value: stats.total, sub: 'Across 5 UP cities', icon: Store, tone: 'bg-[#CCFBF1] text-[#0A5C61]' },
          { label: 'Compliant (< 6 days)', value: stats.compliant, sub: 'Weekly CSV verified', icon: CheckCircle2, tone: 'bg-[#DCFCE7] text-[#15803D]' },
          { label: 'Overdue Alerts (6+ d)', value: stats.overdue, sub: 'WhatsApp/SMS nudge ready', icon: ShieldAlert, tone: 'bg-[#FEE2E2] text-[#DC2626]' },
          { label: 'Annual Recurring (₹)', value: stats.arr, sub: 'Combined tier plans', icon: IndianRupee, tone: 'bg-[#EFF6FF] text-[#2563EB]' },
        ].map((kpi) => {
          const Icon = kpi.icon
          return (
            <div key={kpi.label} className="rounded-2xl bg-white border border-[#E5E7EB] shadow-card p-4 flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-semibold text-[#475569]">{kpi.label}</div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F172A] mt-1 leading-none">
                  <RollingNumber value={kpi.value} prefix={kpi.label.includes('₹') ? '₹' : ''} />
                </div>
                <div className="text-[11px] text-[#475569] mt-1.5">{kpi.sub}</div>
              </div>
              <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${kpi.tone}`}>
                <Icon className="w-5 h-5" />
              </span>
            </div>
          )
        })}
      </div>

      {/* Multi-Tenant Stores, Subdomain & Renewal/Expiry Table */}
      <div className="rounded-2xl bg-white border border-[#E5E7EB] shadow-card overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 border-b border-[#E5E7EB] bg-[#F5F8F8] flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm font-bold text-[#0F172A]">
            Onboarded Pharmacies, Subdomains &amp; Renewal Tracker
          </h2>
          <span className="text-[11px] font-semibold text-[#DC2626] inline-flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {stats.overdue} store{stats.overdue === 1 ? '' : 's'} at 6+ days since last upload
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[940px] text-xs">
            <thead>
              <tr className="border-b border-[#E5E7EB] bg-white text-[10.5px] font-bold uppercase tracking-wider text-ink-500">
                <th className="py-3 pl-4 pr-3">Pharmacy &amp; Subdomain Preview</th>
                <th className="py-3 px-3">Form 20 / Tier</th>
                <th className="py-3 px-3">Licence / Plan Expiry</th>
                <th className="py-3 px-3 text-center">Last Sync</th>
                <th className="py-3 px-3 text-center">Status</th>
                <th className="py-3 pl-3 pr-4 text-right">Compliance Reminder</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {SUPER_ADMIN_STORES.map((s) => {
                const isOverdue = s.lastSyncedDaysAgo >= 6
                const reminded = remindedIds[s.id]
                const ren = RENEWAL_MAP[s.id] || { licenceExp: '31 Mar 2029', subExp: '31 Dec 2027', state: 'active' }
                return (
                  <tr key={s.id} className={isOverdue ? 'bg-[#FEE2E2]/25 hover:bg-[#FEE2E2]/40' : 'hover:bg-[#F5F8F8]'}>
                    <td className="py-3 pl-4 pr-3">
                      <div className="font-bold text-[#0F172A]">{s.name}</div>
                      <div className="text-[10.5px] text-[#475569]">{s.city} • {s.skuCount} SKUs</div>
                      <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EFF6FF] border border-[#BFDBFE] font-mono text-[10px] text-[#2563EB]">
                        <Globe className="w-2.5 h-2.5" />
                        {SUBDOMAIN_MAP[s.id]}
                      </div>
                    </td>
                    <td className="py-3 px-3 space-y-1">
                      <div className="font-mono text-[11px] text-ink-700">{s.form20}</div>
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          s.tier === 'Hospital'
                            ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]'
                            : 'bg-[#CCFBF1] text-[#0A5C61] border-[#99F6E4]'
                        }`}
                      >
                        {s.tier} • ₹{s.annualFee.toLocaleString('en-IN')}/yr
                      </span>
                    </td>
                    <td className="py-3 px-3 text-[11px]">
                      <div className="flex items-center gap-1 font-mono text-ink-800">
                        <CalendarClock className="w-3 h-3 text-[#6D28D9]" />
                        <span>Lic: {ren.licenceExp}</span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        <span className="font-mono text-ink-500">Plan: {ren.subExp}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold ${
                            ren.state === 'urgent'
                              ? 'bg-[#FEE2E2] text-[#B91C1C]'
                              : ren.state === 'soon'
                                ? 'bg-[#FEF3C7] text-[#B45309]'
                                : 'bg-[#DCFCE7] text-[#15803D]'
                          }`}
                        >
                          {ren.state === 'urgent' ? 'Renew Now' : ren.state === 'soon' ? 'Due <60d' : 'Active'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-center font-mono font-bold tnum">
                      <span className={isOverdue ? 'text-[#DC2626]' : 'text-[#15803D]'}>
                        {s.lastSyncedDaysAgo}d ago
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center">
                      {s.lastSyncedDaysAgo >= 7 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#B91C1C] border border-[#FCA5A5] text-[10px] font-bold">
                          Overdue
                        </span>
                      ) : s.lastSyncedDaysAgo === 6 ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] border border-[#FCD34D] text-[10px] font-bold">
                          Due Soon
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] border border-[#86EFAC] text-[10px] font-bold">
                          Compliant
                        </span>
                      )}
                    </td>
                    <td className="py-3 pl-3 pr-4 text-right">
                      {reminded ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803D]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {reminded}
                        </span>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => triggerReminder(s, 'WhatsApp')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-[11px] font-semibold transition-colors"
                          >
                            <MessageSquare className="w-3 h-3" />
                            WhatsApp
                          </button>
                          <button
                            type="button"
                            onClick={() => triggerReminder(s, 'SMS')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-ink-200 hover:border-[#0A5C61] text-[#0F172A] text-[11px] font-semibold transition-colors"
                          >
                            <Smartphone className="w-3 h-3" />
                            SMS
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Annual Billing Plan Tiers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {ANNUAL_PLAN_TIERS.map((plan, idx) => (
          <div
            key={plan.name}
            className={`rounded-2xl border p-5 sm:p-6 shadow-card space-y-4 ${
              idx === 1
                ? 'bg-[#EFF6FF] border-[#BFDBFE]'
                : 'bg-[#CCFBF1]/45 border-[#5EEAD4]'
            }`}
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-extrabold text-[#0F172A]">
                  {plan.name}
                </h3>
                <p className="text-xs text-[#475569] mt-0.5">{plan.target}</p>
              </div>
              <span
                className={`font-mono text-sm font-extrabold px-3 py-1 rounded-xl border ${
                  idx === 1
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'bg-[#0A5C61] text-white border-[#0A5C61]'
                }`}
              >
                {plan.priceRange}
              </span>
            </div>
            <ul className="space-y-2 text-xs text-[#0F172A]">
              {plan.features.map((f) => (
                <li key={f} className="flex items-start gap-2">
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 mt-0.5 ${idx === 1 ? 'text-[#2563EB]' : 'text-[#0A5C61]'}`}
                  />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </main>
  )
}
