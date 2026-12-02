import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Phone, MapPin, Clock, Mail, User, ShieldCheck, ExternalLink, X, Monitor } from 'lucide-react'

const quickLinks = [
  { label: 'Home', to: '/' },
  { label: 'Our Doctors', to: '/doctors' },
  { label: 'Diagnostic Services', to: '/diagnostics' },
  { label: 'Hospital Gallery', to: '/gallery' },
  { label: 'Book Consultation', to: '/book-consultation' },
  { label: 'Home Collection', to: '/book-collection' },
  { label: 'View Reports', to: '/reports' },
  { label: 'Contact Us', to: '/contact' },
]

const services = [
  'Advanced Pathology (Blood, Urine, Stool, Semen, Sputum)',
  'Digital X-Ray & Computerized ECG',
  'EEG & NCV (Neurological Testing)',
  '24-Hour Holter Monitoring',
  'Endoscopy & PFT (Pulmonary Function)',
  'Ultrasonography (USG)',
  '24/7 Home Sample Collection',
  'Oxygen Cylinder Supply & Support',
]

export default function Footer() {
  const [portalOpen, setPortalOpen] = useState(false)

  useEffect(() => {
    if (!portalOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') setPortalOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [portalOpen])

  return (
    <footer className="bg-slate-900 text-slate-300">
      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand column */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <img
                src="/images/logo.jpg"
                alt="New Life Care Diagnostic Centre Logo"
                className="w-12 h-12 rounded-full border-2 border-[#d91d24] shadow-md object-cover bg-white p-0.5"
              />
              <div className="leading-tight">
                <span className="font-black text-white text-lg font-nunito block leading-tight">
                  New Life Care
                </span>
                <span className="text-xs text-red-400 font-black uppercase tracking-wider leading-none">
                  Diagnostic Centre
                </span>
              </div>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed mb-4">
              NABL M(EL)T Accredited & ISO 9001:2015 Certified Diagnostic Laboratory in Keranitola, Midnapore. Accurate pathology, specialized imaging, and 24/7 emergency service.
            </p>
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="bg-emerald-900/50 text-emerald-400 text-xs font-semibold px-3 py-1 rounded-full border border-emerald-800">
                ✓ NABL Accredited
              </span>
              <span className="bg-rose-900/50 text-rose-300 text-xs font-semibold px-3 py-1 rounded-full border border-rose-800">
                ⭐ 4.9 Rating
              </span>
              <span className="bg-sky-900/50 text-sky-300 text-xs font-semibold px-3 py-1 rounded-full border border-sky-800">
                🕐 24/7 Open
              </span>
            </div>
            <div className="p-2 bg-white/5 rounded-xl border border-white/10 max-w-[240px]">
              <img
                src="/images/accreditations-strip.jpg"
                alt="NABL, ISO, IAF, KAB Quality Accreditations"
                className="h-8 object-contain w-full"
              />
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-slate-400 text-sm hover:text-sky-400 transition-colors flex items-center gap-1"
                  >
                    <span className="text-sky-600">›</span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Our Services
            </h3>
            <ul className="space-y-2">
              {services.map((service) => (
                <li key={service} className="text-slate-400 text-sm flex items-center gap-1">
                  <span className="text-emerald-500">›</span>
                  {service}
                </li>
              ))}
            </ul>
          </div>

          {/* Contact info */}
          <div>
            <h3 className="text-white font-semibold text-sm uppercase tracking-wider mb-4">
              Contact Us
            </h3>
            <div className="space-y-3">
              <div className="flex gap-3">
                <MapPin size={16} className="text-sky-400 mt-0.5 shrink-0" />
                <p className="text-slate-400 text-sm leading-relaxed">
                  Keranitola, Station Road,<br />
                  Near Mahamaya Nursing Home,<br />
                  Rabindra Nagar East,<br />
                  Midnapore, West Bengal 721101
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Phone size={16} className="text-sky-400 shrink-0" />
                <div className="text-sm">
                  <a href="tel:9733525031" className="text-slate-400 hover:text-sky-400 transition-colors block">
                    +91 97335 25031
                  </a>
                  <a href="tel:9647393949" className="text-slate-400 hover:text-sky-400 transition-colors block">
                    +91 96473 93949
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Mail size={16} className="text-sky-400 shrink-0" />
                <a href="mailto:newlifecaredc@gmail.com" className="text-slate-400 hover:text-sky-400 text-sm transition-colors block">
                  newlifecaredc@gmail.com
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Clock size={16} className="text-sky-400 shrink-0" />
                <div className="text-sm text-slate-400">
                  <p>Open Daily: 24x7 Services Available</p>
                  <p className="text-emerald-400 font-medium">Home Collection: 24/7</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-slate-500 text-xs text-center sm:text-left">
            © {new Date().getFullYear()} New Life Care Diagnostic Centre, Midnapore. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs text-slate-500">
            <a
              href="https://web.getcharge.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-sky-400 transition-colors font-medium"
            >
              Powered by <span className="text-slate-300 font-semibold">GetCharge</span>
            </a>
            <span className="text-slate-700">|</span>
            <button
              type="button"
              onClick={() => setPortalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border border-slate-700 font-semibold transition-colors cursor-pointer"
            >
              <User className="w-3.5 h-3.5 text-sky-400" />
              <span>Profile</span>
            </button>
          </div>
        </div>
      </div>

      {/* Profile Portal Popup */}
      {portalOpen && (
        <div
          onClick={() => setPortalOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white text-slate-900 rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 relative"
          >
            <button
              type="button"
              onClick={() => setPortalOpen(false)}
              aria-label="Close popup"
              className="absolute top-4 right-4 p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-[#07478f] flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-slate-900 font-nunito">Staff & Portal Access</h3>
                <p className="text-xs text-slate-500">Choose a portal to continue</p>
              </div>
            </div>

            <div className="space-y-3">
              <Link
                to="/admin/login"
                onClick={() => setPortalOpen(false)}
                className="flex items-center justify-between gap-3 p-4 rounded-2xl border border-slate-200 hover:border-[#07478f] bg-slate-50 hover:bg-sky-50/70 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#07478f] text-white flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 group-hover:text-[#07478f]">Admin Portal</p>
                    <p className="text-[11px] text-slate-500">Website, Doctors & Bookings</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#07478f]">&rarr;</span>
              </Link>

              <a
                href="https://lis.newlifecaremidnapore.com/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setPortalOpen(false)}
                className="flex items-center justify-between gap-3 p-4 rounded-2xl border border-slate-200 hover:border-[#d91d24] bg-slate-50 hover:bg-rose-50/70 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#d91d24] text-white flex items-center justify-center shrink-0">
                    <Monitor className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 group-hover:text-[#d91d24]">LIS Portal</p>
                    <p className="text-[11px] text-slate-500">Main Laboratory System</p>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-[#d91d24]" />
              </a>
            </div>
          </div>
        </div>
      )}
    </footer>
  )
}
