import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Sparkles,
  ArrowRight,
  Home,
  Package,
} from 'lucide-react'
import { getHealthPackages } from '../../services/api'

export default function TransparentPackagesMatrix() {
  const [packages, setPackages] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    getHealthPackages()
      .then((data) => {
        if (mounted && Array.isArray(data)) {
          setPackages(data.slice(0, 6))
        }
      })
      .catch(() => {
        if (mounted) setPackages([])
      })
      .finally(() => {
        if (mounted) setLoading(false)
      })
    return () => {
      mounted = false
    }
  }, [])

  return (
    <section className="py-16 md:py-24 bg-slate-50 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-black uppercase tracking-wider mb-3">
            <Sparkles size={13} className="text-rose-600" />
            <span>Live LIS Checkup Packages & Profiles</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black font-nunito text-slate-900 tracking-tight leading-tight">
            Health Checkup Packages &{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-600 via-red-500 to-sky-600">
              Diagnostic Profiles
            </span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-3 leading-relaxed">
            Synced directly every 24 hours from our laboratory main server. Prices reflect live LIS rates, or &quot;On Enquiry&quot; where custom quotes apply.
          </p>
        </div>

        {/* Live Packages Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white rounded-3xl border border-slate-200 p-8 h-64 animate-pulse" />
            ))}
          </div>
        ) : packages.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center max-w-xl mx-auto mb-10 shadow-2xs">
            <Package className="w-10 h-10 text-sky-500 mx-auto mb-3" />
            <p className="text-slate-700 font-bold text-base">Live Packages Synced via LIS</p>
            <p className="text-slate-500 text-xs mt-1">
              Browse the full test catalog or call reception at 97335 25031 for custom health package pricing.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch mb-10">
            {packages.map((pkg, idx) => {
              const priceNum = Number(pkg.price) || 0
              return (
                <motion.div
                  key={pkg._id || pkg.id || idx}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  className="bg-white rounded-3xl border border-slate-200 hover:border-sky-300 transition-all shadow-sm hover:shadow-lg flex flex-col justify-between p-6 sm:p-7"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border bg-sky-50 text-[#07478f] border-sky-200">
                        {pkg.type || pkg.Type || 'Package'}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-400">
                        Code: {pkg.testCode || pkg.id}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-black font-nunito text-slate-900 leading-snug mb-2">
                      {pkg.name}
                    </h3>

                    {pkg.deptName && (
                      <p className="text-xs text-slate-500 font-medium mb-4">
                        {pkg.deptName}
                      </p>
                    )}

                    <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mb-5 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        {priceNum > 0 ? 'Live Price' : 'Pricing'}
                      </span>
                      <span className={`font-black font-nunito ${priceNum > 0 ? 'text-2xl text-[#07478f]' : 'text-sm text-rose-600'}`}>
                        {priceNum > 0 ? `₹${priceNum}` : 'On Enquiry'}
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/book-collection?testId=${encodeURIComponent(pkg.testCode || pkg.id)}`}
                    className="w-full flex items-center justify-center gap-2 font-bold text-xs sm:text-sm py-3 px-4 rounded-xl bg-gradient-to-r from-[#d91d24] to-red-600 hover:from-red-500 hover:to-red-700 text-white shadow-md shadow-red-600/20 transition-all"
                  >
                    <Home size={15} />
                    <span>Book Home Collection</span>
                    <ArrowRight size={14} />
                  </Link>
                </motion.div>
              )
            })}
          </div>
        )}

        {/* Callout */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 text-center max-w-2xl mx-auto shadow-2xs">
          <p className="text-xs sm:text-sm text-slate-700 font-medium">
            Looking for an individual test, profile, or template from our live LIS catalog?
          </p>
          <div className="flex items-center justify-center gap-4 mt-3">
            <Link to="/diagnostics" className="text-xs font-bold text-rose-600 hover:underline">
              Browse Complete Live Catalog →
            </Link>
            <span className="text-slate-300">•</span>
            <a href="tel:09733525031" className="text-xs font-bold text-sky-600 hover:underline">
              Call Helpdesk: 097335 25031
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
