import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Heart,
  Brain,
  FlaskConical,
  Wind,
  Activity,
  ArrowRight,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { getTestCatalog } from '../../services/api'

const SYSTEMS = [
  {
    id: 'haematology',
    name: 'Haematology & Complete Blood Counts',
    shortName: 'Haematology',
    keywords: ['haematology', 'hematology', 'hemoglobin', 'cbc', 'platelet'],
    icon: FlaskConical,
    tag: 'Automated Analyzers',
    tagColor: 'bg-rose-50 text-rose-700 border-rose-200',
    accentColor: 'from-rose-500 to-red-600',
    description:
      'Automated 5-part hematology cell counting, coagulation assays, ESR, peripheral smears, and complete blood count investigations.',
    parameters: ['5-Part Cell Counter', 'Pathologist Smear Review', 'Barcoded Vacutainers', 'NABL Accredited'],
  },
  {
    id: 'biochemistry',
    name: 'Biochemistry, Liver, Kidney & Diabetes',
    shortName: 'Biochemistry',
    keywords: ['biochemistry', 'glucose', 'lipid', 'liver', 'bilirubin', 'creatinine', 'thyroid'],
    icon: Activity,
    tag: 'Robotic Clinical Chemistry',
    tagColor: 'bg-sky-50 text-sky-700 border-sky-200',
    accentColor: 'from-sky-500 to-cyan-600',
    description:
      'High-throughput spectrophotometric clinical chemistry for diabetes, lipid risk, liver function, kidney markers, and thyroid assays.',
    parameters: ['Robotic Liquid Pipetting', 'Daily Dual Calibration', 'Direct LIS Sync', 'Rapid Turnaround'],
  },
  {
    id: 'cardiology',
    name: 'Cardiology & Cardiac Markers',
    shortName: 'Heart & ECG',
    keywords: ['cardio', 'ecg', 'holter', 'troponin', 'lipid', 'ck'],
    icon: Heart,
    tag: 'Cardiac Diagnostics',
    tagColor: 'bg-rose-50 text-rose-700 border-rose-200',
    accentColor: 'from-rose-500 to-pink-600',
    description:
      'Computerized 12-lead digital ECG, 24-hour ambulatory Holter monitoring, and cardiac biomarker investigations.',
    parameters: ['12-Lead Computerized ECG', '24-Hour Holter', 'Cardiac Biomarkers', 'Urgent Bay'],
  },
  {
    id: 'neurology',
    name: 'Neurology & Electrophysiology',
    shortName: 'Brain & Nerves',
    keywords: ['neuro', 'eeg', 'ncv'],
    icon: Brain,
    tag: 'Neuro Bay',
    tagColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    accentColor: 'from-indigo-500 to-purple-600',
    description:
      'Electrophysiological diagnostic setup for digital 32-channel EEG and Nerve Conduction Velocity (NCV) evaluations.',
    parameters: ['Digital 32-Channel EEG', 'Nerve Conduction (NCV)', 'Evoked Potentials', 'Specialist Verified'],
  },
  {
    id: 'respiratory',
    name: 'Pulmonology, Microbiology & Urine',
    shortName: 'Urine & Cultures',
    keywords: ['urine', 'stool', 'culture', 'sputum', 'chem', 'sero'],
    icon: Wind,
    tag: 'Clinical Pathology',
    tagColor: 'bg-teal-50 text-teal-700 border-teal-200',
    accentColor: 'from-teal-500 to-emerald-600',
    description:
      'Routine and specialized urine, stool, sputum, serology, and microbiology investigations alongside 24/7 emergency oxygen support.',
    parameters: ['Digital Microscopy', 'Culture & Sensitivity', 'Serology & ELISA', '24/7 Oxygen Support'],
  },
]

export default function InteractiveHealthExplorer() {
  const [activeTab, setActiveTab] = useState(SYSTEMS[0].id)
  const [catalog, setCatalog] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    getTestCatalog()
      .then((data) => {
        if (mounted && Array.isArray(data)) setCatalog(data)
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [])

  const cur = SYSTEMS.find((s) => s.id === activeTab) || SYSTEMS[0]
  const Icon = cur.icon

  const matchedTests = useMemo(() => {
    return catalog
      .filter((t) => {
        const hay = `${t.category || ''} ${t.deptName || ''} ${t.name || ''}`.toLowerCase()
        return cur.keywords.some((kw) => hay.includes(kw))
      })
      .slice(0, 6)
  }, [catalog, cur])

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-transparent via-[#f0f7fe]/70 to-transparent relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-black uppercase tracking-wider mb-3">
            <Sparkles size={13} className="text-rose-600" />
            <span>Interactive Diagnostic System</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black font-nunito text-slate-900 tracking-tight leading-tight">
            Explore Diagnostics By{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-600 via-red-500 to-sky-600">
              Clinical Department
            </span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-3 leading-relaxed">
            Select a clinical department below to view live tests and prices synced directly from our laboratory main server.
          </p>
        </div>

        <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-8">
          {SYSTEMS.map((sys) => {
            const TabIcon = sys.icon
            const isActive = sys.id === activeTab
            return (
              <button
                key={sys.id}
                onClick={() => setActiveTab(sys.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold shrink-0 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20 scale-105'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <TabIcon size={16} className={isActive ? 'text-rose-400' : 'text-slate-400'} />
                <span>{sys.shortName}</span>
              </button>
            )
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={cur.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-100 bg-gradient-to-br from-slate-50/50 via-white to-slate-50/30">
                <div>
                  <div className="flex items-center gap-2.5 mb-4">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${cur.accentColor} text-white flex items-center justify-center shadow-md`}>
                      <Icon size={24} />
                    </div>
                    <div>
                      <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${cur.tagColor}`}>
                        {cur.tag}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-black font-nunito text-slate-900 leading-tight mt-1">
                        {cur.name}
                      </h3>
                    </div>
                  </div>

                  <p className="text-slate-600 text-sm leading-relaxed mb-6">
                    {cur.description}
                  </p>

                  <div className="grid grid-cols-2 gap-2 mb-6">
                    {cur.parameters.map((param, i) => (
                      <div key={i} className="text-xs font-semibold text-slate-800 bg-white border border-slate-200/80 rounded-xl px-3 py-2 shadow-2xs truncate">
                        {param}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to="/book-collection"
                    className="flex-1 text-center bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-bold text-xs sm:text-sm py-3 px-4 rounded-xl shadow-md shadow-rose-600/20 transition-all"
                  >
                    Book Home Collection
                  </Link>
                  <Link
                    to="/diagnostics"
                    className="inline-flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs sm:text-sm py-3 px-4 rounded-xl transition-all"
                  >
                    <span>View Catalog</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
                      Live Tests from LIS Catalog
                    </h4>
                    <span className="text-[11px] font-bold text-slate-500">
                      Live Pricing
                    </span>
                  </div>

                  {loading ? (
                    <div className="space-y-3">
                      {[1, 2, 3, 4].map((n) => (
                        <div key={n} className="h-14 rounded-2xl bg-slate-100 animate-pulse" />
                      ))}
                    </div>
                  ) : matchedTests.length === 0 ? (
                    <div className="text-center py-8 text-slate-500 text-sm">
                      Browse our <Link to="/diagnostics" className="text-[#07478f] font-bold underline">complete diagnostics catalog</Link> for available tests in this category.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {matchedTests.map((t, idx) => {
                        const priceNum = Number(t.price) || 0
                        return (
                          <div
                            key={t._id || t.testCode || idx}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3.5 rounded-2xl border border-slate-100 hover:border-slate-200 hover:bg-slate-50/60 transition-all"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-6 h-6 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center shrink-0">
                                {idx + 1}
                              </span>
                              <div className="min-w-0">
                                <span className="text-sm font-bold text-slate-900 block leading-tight truncate">
                                  {t.name}
                                </span>
                                <span className="text-[11px] text-slate-400 font-mono">
                                  Code: {t.testCode || t.id} • {t.type || t.Type || 'Test'}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 self-start sm:self-auto ml-8 sm:ml-0 shrink-0">
                              <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
                                priceNum > 0
                                  ? 'text-[#07478f] bg-sky-50 border-sky-200'
                                  : 'text-rose-700 bg-rose-50 border-rose-200'
                              }`}>
                                {priceNum > 0 ? `₹${priceNum}` : 'On Enquiry'}
                              </span>
                              <Link
                                to={`/book-collection?testId=${encodeURIComponent(t.testCode || t.id)}`}
                                className="text-xs font-bold text-sky-600 hover:text-sky-700 hover:underline px-1 py-1"
                              >
                                Book →
                              </Link>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-3">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck size={15} className="text-emerald-600" />
                    <span>NABL Approved Methodology & Digital Barcoded Vials</span>
                  </div>
                  <Link
                    to="/book-consultation"
                    className="text-rose-600 hover:text-rose-700 font-bold inline-flex items-center gap-1"
                  >
                    <span>Consult Visiting Doctor</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
