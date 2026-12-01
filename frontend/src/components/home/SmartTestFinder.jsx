import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ShieldAlert,
  Home,
} from 'lucide-react'
import { getTestCatalog } from '../../services/api'

const CATEGORIES = [
  { id: 'Test', title: 'Individual Diagnostic Tests', badge: 'Live LIS Tests', desc: 'Single laboratory tests synced directly from our automated LIS catalog.' },
  { id: 'Profile', title: 'Multi-Parameter Test Profiles', badge: 'Panels & Profiles', desc: 'Comprehensive organ and metabolic diagnostic panels.' },
  { id: 'Package', title: 'Health Checkup Packages', badge: 'Bundled Packages', desc: 'Combined preventive health checkups synchronized from our main server.' },
  { id: 'Template', title: 'Specialized Templates & Reports', badge: 'Microscopy & Special', desc: 'Specialized urine, stool, histopathology, and bacteriology templates.' },
]

export default function SmartTestFinder() {
  const [selectedType, setSelectedType] = useState('Test')
  const [catalog, setCatalog] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    getTestCatalog()
      .then((data) => {
        if (mounted && Array.isArray(data)) setCatalog(data)
      })
      .catch(() => {
        if (mounted) setCatalog([])
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [])

  const currentCat = CATEGORIES.find((c) => c.id === selectedType) || CATEGORIES[0]

  const matchingTests = useMemo(() => {
    return catalog
      .filter((t) => (t.type || t.Type || 'Test').toLowerCase() === selectedType.toLowerCase())
      .slice(0, 8)
  }, [catalog, selectedType])

  return (
    <section className="py-16 md:py-24 bg-slate-900 text-white relative overflow-hidden">
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-rose-600/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/2 -right-32 w-96 h-96 bg-sky-500/15 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-cyan-300 text-xs font-black uppercase tracking-wider mb-3 backdrop-blur-md">
            <Sparkles size={13} className="text-cyan-400" />
            <span>Live LIS Catalog Explorer</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black font-nunito tracking-tight text-white leading-tight">
            Explore Live Tests & Pricing in{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-cyan-300 to-rose-400">
              One Single Tap
            </span>
          </h2>
          <p className="text-slate-300 text-sm sm:text-base mt-3 leading-relaxed">
            Browse real tests, profiles, packages, and templates synced directly from our laboratory main server.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-10">
          {CATEGORIES.map((c) => {
            const isSel = c.id === selectedType
            return (
              <button
                key={c.id}
                onClick={() => setSelectedType(c.id)}
                className={`p-4 rounded-2xl text-left transition-all cursor-pointer flex flex-col justify-between ${
                  isSel
                    ? 'bg-gradient-to-br from-rose-600 to-red-700 text-white shadow-xl shadow-rose-600/30 scale-[1.02] border-2 border-rose-400'
                    : 'bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                <h4 className="font-bold text-xs sm:text-sm leading-snug">{c.title}</h4>
                <span className={`text-[10px] font-bold mt-2 block ${isSel ? 'text-rose-200' : 'text-slate-400'}`}>
                  {c.badge}
                </span>
              </button>
            )
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentCat.id}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.25 }}
            className="bg-gradient-to-b from-white/10 to-white/5 border border-white/15 rounded-3xl p-6 sm:p-8 lg:p-10 backdrop-blur-xl shadow-2xl"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <span className="text-xs uppercase tracking-wider font-extrabold text-cyan-300 block mb-1">
                  {currentCat.badge}
                </span>
                <h3 className="text-2xl font-black font-nunito text-white mb-2">
                  {currentCat.title}
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed mb-6">
                  {currentCat.desc}
                </p>

                {loading ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[1, 2, 3, 4].map((n) => (
                      <div key={n} className="h-11 rounded-xl bg-white/10 animate-pulse" />
                    ))}
                  </div>
                ) : matchingTests.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4">
                    No items found in this category yet. View the full diagnostics catalog for all live tests.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-6">
                    {matchingTests.map((t) => {
                      const p = Number(t.price) || 0
                      return (
                        <Link
                          key={t._id || t.testCode}
                          to={`/book-collection?testId=${encodeURIComponent(t.testCode || t.id)}`}
                          className="flex items-center justify-between gap-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-200 transition-colors"
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                            <span className="truncate font-medium">{t.name}</span>
                          </span>
                          <span className={`font-bold shrink-0 ${p > 0 ? 'text-cyan-300' : 'text-amber-300'}`}>
                            {p > 0 ? `₹${p}` : 'On Enquiry'}
                          </span>
                        </Link>
                      )
                    })}
                  </div>
                )}

                <Link
                  to="/diagnostics"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 hover:text-cyan-200 hover:underline"
                >
                  <span>Search All {catalog.length} Live Tests</span>
                  <ArrowRight size={13} />
                </Link>
              </div>

              <div className="lg:col-span-5 bg-white/10 border border-white/15 rounded-2xl p-6 sm:p-8 flex flex-col justify-between text-center lg:text-left">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-black bg-sky-500/20 text-sky-300 border border-sky-400/30 mb-3">
                    <ShieldAlert size={14} className="text-sky-400" />
                    <span>NABL M(EL)T Reg. 02159 Assured</span>
                  </div>
                  <h4 className="text-xl sm:text-2xl font-black font-nunito text-white mb-2">
                    Doorstep Barcode Booking
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed mb-6">
                    Every online home collection request generates a scannable Booking Barcode ID synced directly with our reception desk.
                  </p>
                </div>

                <div className="space-y-3">
                  <Link
                    to="/book-collection"
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-rose-600 via-red-500 to-rose-600 hover:from-rose-500 hover:to-red-500 text-white font-bold text-sm py-3.5 px-6 rounded-xl shadow-xl shadow-rose-600/30 transition-all"
                  >
                    <Home size={16} />
                    <span>Book Doorstep Sample Collection</span>
                    <ArrowRight size={16} />
                  </Link>

                  <a
                    href="https://wa.me/919733525031?text=Hello%20New%20Life%20Care,%20I%20would%20like%20to%20enquire%20about%20a%20diagnostic%20test."
                    target="_blank"
                    rel="noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-3 px-4 rounded-xl transition-all shadow-md"
                  >
                    <span>WhatsApp Enquiry (9733525031)</span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
