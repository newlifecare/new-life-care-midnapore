import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  CalendarDays,
  ArrowRight,
  Activity,
  Stethoscope,
  Award,
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Images,
  Maximize2,
  X,
  Phone,
  ShieldCheck,
  MapPin,
  Microscope,
} from 'lucide-react'
import { getGallery, getDoctors } from '../services/api'

const INSTITUTES = [
  { name: 'AIIMS', badge: 'Reports Accepted' },
  { name: 'Manipal Hospitals', badge: 'Clinical Standards' },
  { name: 'SSKM / IPGMER', badge: 'Referral Validated' },
  { name: 'PGIMER Chandigarh', badge: 'NABL Accredited' },
  { name: 'BHU Varanasi', badge: 'Quality Assured' },
  { name: 'NIMHANS Bangalore', badge: 'Neuro Diagnostics' },
]

const CLINICAL_HIGHLIGHTS = [
  { title: 'Automated Pathology & Blood Diagnostics', subtitle: 'Robotic Biochemistry & 5-Part Hematology', color: 'text-[#07478f]' },
  { title: 'Cardiology & Digital ECG / Holter', subtitle: 'Computerized 12-Lead ECG & Monitoring', color: 'text-rose-600' },
  { title: 'Neuro-Diagnostics (EEG & NCV)', subtitle: '32-Channel Brain & Nerve Electrophysiology', color: 'text-[#07478f]' },
  { title: '24/7 Home Sample Collection', subtitle: 'Doorstep Phlebotomy Across Midnapore', color: 'text-emerald-700' },
]

export default function HeroSection() {
  const [tickerIdx, setTickerIdx] = useState(0)
  const [doctors, setDoctors] = useState([])
  const [galleryItems, setGalleryItems] = useState([])
  const [slideIdx, setSlideIdx] = useState(0)
  const [direction, setDirection] = useState(1)
  const [isPaused, setIsPaused] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  useEffect(() => {
    let mounted = true
    getDoctors()
      .then((data) => {
        if (mounted && Array.isArray(data)) setDoctors(data)
      })
      .catch(() => {})
    getGallery()
      .then((data) => {
        if (mounted && Array.isArray(data)) {
          setGalleryItems(data.filter((item) => Boolean(item.imageUrl)))
        }
      })
      .catch(() => {})
    return () => {
      mounted = false
    }
  }, [])

  const tickerItems =
    doctors.length > 0
      ? doctors.map((d) => ({
          title: d.specialization || 'Specialist Consultation',
          subtitle: `${d.name}${d.qualification ? ` • ${d.qualification}` : ''}`,
          color: 'text-[#07478f]',
        }))
      : CLINICAL_HIGHLIGHTS

  useEffect(() => {
    const timer = setInterval(() => {
      setTickerIdx((prev) => (prev + 1) % tickerItems.length)
    }, 3500)
    return () => clearInterval(timer)
  }, [tickerItems.length])

  useEffect(() => {
    if (isPaused || galleryItems.length <= 1) return
    const timer = setInterval(() => {
      setDirection(1)
      setSlideIdx((prev) => (prev + 1) % galleryItems.length)
    }, 5500)
    return () => clearInterval(timer)
  }, [isPaused, galleryItems.length])

  const handleNext = () => {
    if (galleryItems.length === 0) return
    setDirection(1)
    setSlideIdx((prev) => (prev + 1) % galleryItems.length)
  }

  const handlePrev = () => {
    if (galleryItems.length === 0) return
    setDirection(-1)
    setSlideIdx((prev) => (prev === 0 ? galleryItems.length - 1 : prev - 1))
  }

  const slideVariants = {
    enter: (dir) => ({ x: dir > 0 ? '100%' : '-100%', opacity: 0, scale: 0.98 }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: { x: { type: 'spring', stiffness: 280, damping: 28 }, opacity: { duration: 0.35 } },
    },
    exit: (dir) => ({
      x: dir > 0 ? '-100%' : '100%',
      opacity: 0,
      scale: 0.98,
      transition: { x: { type: 'spring', stiffness: 280, damping: 28 }, opacity: { duration: 0.25 } },
    }),
  }

  const curTicker = tickerItems[tickerIdx % tickerItems.length] || CLINICAL_HIGHLIGHTS[0]
  const curSlide = galleryItems[slideIdx] || null

  return (
    <>
      <section className="relative bg-gradient-to-br from-[#ebf5ff] via-[#e2f1fd] to-[#f2f8ff] text-slate-900 overflow-hidden min-h-screen flex flex-col justify-between pt-28 sm:pt-32 md:pt-36 lg:pt-38 pb-0">
        {/* Luminous Light Bluish Clinical Gradient Glows */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-28 -left-20 w-[600px] h-[600px] bg-sky-300/25 rounded-full blur-[140px]" />
          <div className="absolute top-1/4 -right-24 w-[650px] h-[650px] bg-blue-400/20 rounded-full blur-[150px]" />
          <div className="absolute top-1/2 left-1/3 w-[550px] h-[550px] bg-cyan-200/20 rounded-full blur-[140px]" />
          <div className="absolute -bottom-28 right-1/4 w-[600px] h-[600px] bg-sky-200/30 rounded-full blur-[150px]" />
          <div className="absolute top-20 left-1/2 w-[400px] h-[400px] bg-rose-500/5 rounded-full blur-[120px]" />

          <div className="absolute top-12 right-8 w-72 h-72 opacity-25 pointer-events-none hidden md:block">
            <svg viewBox="0 0 200 200" className="w-full h-full fill-none stroke-sky-500 stroke-[1.5]">
              <polygon points="100,10 130,28 130,62 100,80 70,62 70,28" />
              <polygon points="160,45 190,63 190,97 160,115 130,97 130,63" />
              <polygon points="100,80 130,98 130,132 100,150 70,132 70,98" />
              <polygon points="40,45 70,63 70,97 40,115 10,97 10,63" />
              <polygon points="160,115 190,133 190,167 160,185 130,167 130,133" />
            </svg>
          </div>
        </div>

        {/* Dynamic ECG Wave Line */}
        <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 opacity-[0.09] pointer-events-none select-none overflow-hidden">
          <svg viewBox="0 0 1200 120" className="w-full h-28" preserveAspectRatio="none">
            <path
              d="M 0,60 L 200,60 L 220,20 L 240,100 L 260,30 L 280,75 L 300,60 L 500,60 L 520,10 L 540,110 L 560,20 L 580,80 L 600,60 L 800,60 L 820,20 L 840,100 L 860,30 L 880,75 L 900,60 L 1200,60"
              fill="none"
              stroke="url(#ecgThemeGradient)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="ecgThemeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#07478f" />
                <stop offset="50%" stopColor="#d91d24" />
                <stop offset="100%" stopColor="#07478f" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* Main Content Grid */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full my-auto py-6 sm:py-8 lg:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Column: Prominent Branding */}
            <div className="lg:col-span-6 xl:col-span-6 flex flex-col justify-center">
              <motion.div
                initial={{ opacity: 0, y: -15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="flex items-center gap-3 mb-3.5"
              >
                <img
                  src="/images/logo.jpg"
                  alt="New Life Care Diagnostic Centre Official Logo"
                  className="w-13 h-13 sm:w-15 sm:h-15 rounded-full border-2 border-[#d91d24] shadow-md object-cover bg-white shrink-0 p-0.5"
                />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#d91d24] bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full inline-block">
                      Govt. Regd. Lab • Reg. No. 02159
                    </span>
                    <span className="text-xs text-slate-500 font-bold italic hidden sm:inline-block">
                      &quot;We care for you...&quot;
                    </span>
                  </div>
                  <span className="text-xs text-slate-600 font-semibold flex items-center gap-1.5 mt-0.5">
                    <MapPin size={12} className="text-[#d91d24]" />
                    Keranitola, Paschim Medinipur - 721101
                  </span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="mb-3"
              >
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black font-nunito tracking-tight leading-[1.06]">
                  <span className="text-[#07478f] block">New Life Care</span>
                  <span className="text-[#d91d24] flex items-center gap-2 flex-wrap mt-1">
                    <span>Diagnostic Centre</span>
                    <svg
                      viewBox="0 0 90 24"
                      className="w-16 sm:w-20 h-6 text-[#d91d24] inline-block shrink-0"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M0 12h20l5-9 6 18 5-13 4 8 5-4h45" />
                    </svg>
                  </span>
                </h1>

                <div className="mt-3.5 inline-flex items-center gap-2 bg-gradient-to-r from-[#d91d24] via-red-600 to-[#b91c1c] text-white font-black text-xs sm:text-sm px-4 py-2 rounded-xl shadow-md shadow-red-600/20">
                  <Award size={16} className="text-amber-300 shrink-0" />
                  <span>NABL M(EL)T Accredited & ISO 9001 : 2015 Certified Laboratory</span>
                </div>
              </motion.div>

              {/* Official Certificate Badges Strip */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="bg-white border border-slate-200/90 rounded-2xl p-2.5 sm:p-3 shadow-xs mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 pl-1">
                    Quality Seals:
                  </span>
                  <img
                    src="/images/accreditations-strip.jpg"
                    alt="Accreditations: NABL LABS, ISO 9001:2015, IAF, KAB KAB-QC-88"
                    className="h-8 sm:h-9 object-contain"
                  />
                </div>
                <div className="flex items-center gap-2 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200/60 shrink-0">
                  <ShieldCheck size={14} className="text-emerald-600" />
                  <span>Reports Valid Globally & at AIIMS</span>
                </div>
              </motion.div>

              {/* Services Strip */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.25 }}
                className="mb-5"
              >
                <div className="flex items-center gap-1.5 text-xs font-black text-[#d91d24] uppercase tracking-wider mb-1.5">
                  <span>Our Services &gt;&gt;</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-slate-700">
                  {['Pathology', 'Digital X-Ray', 'ECG', 'Doctor Consultation', 'Health Check-Up Packages', 'Home Sample Collection'].map((svc, idx) => (
                    <span
                      key={idx}
                      className="bg-slate-100/90 hover:bg-slate-200/80 border border-slate-200/80 px-2.5 py-1 rounded-lg transition-colors inline-flex items-center gap-1"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#d91d24]" />
                      {svc}
                    </span>
                  ))}
                </div>
              </motion.div>

              {/* Dynamic Rotating Specialist / Clinical Highlight Bar */}
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="bg-slate-50/80 border border-slate-200 rounded-2xl p-3 sm:p-4 mb-5 relative overflow-hidden group hover:border-slate-300 transition-colors"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#07478f] to-blue-700 text-white flex items-center justify-center shrink-0 shadow-md shadow-blue-900/20">
                      <Stethoscope size={20} />
                    </div>
                    <div className="min-w-0">
                      <span className="text-[10px] font-black text-[#d91d24] uppercase tracking-wider block">
                        {doctors.length > 0 ? 'Live Specialist Chamber Schedule' : 'Clinical & Diagnostic Highlights'}
                      </span>
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={curTicker.title + curTicker.subtitle}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.2 }}
                        >
                          <p className={`text-sm sm:text-base font-bold font-nunito leading-tight truncate ${curTicker.color}`}>
                            {curTicker.title}
                          </p>
                          <p className="text-xs text-slate-600 mt-0.5 font-medium truncate">
                            {curTicker.subtitle}
                          </p>
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>

                  <Link
                    to="/doctors"
                    className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-slate-800 hover:text-white bg-white hover:bg-slate-900 px-3 py-1.5 rounded-xl transition-all border border-slate-200 shrink-0"
                  >
                    {doctors.length > 0 ? `All ${doctors.length} Doctors` : 'Doctors Panel'} <ArrowRight size={12} />
                  </Link>
                </div>
              </motion.div>

              {/* Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.35 }}
                className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 mb-5"
              >
                <Link
                  to="/book-consultation"
                  className="group inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#d91d24] via-red-600 to-[#b91c1c] hover:from-red-500 hover:to-red-700 text-white font-black text-sm sm:text-base px-6 py-3.5 rounded-2xl shadow-xl shadow-red-600/25 hover:shadow-red-600/40 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <CalendarDays size={18} />
                  <span>Book Doctor Appointment</span>
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  to="/book-collection"
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border-2 border-slate-200 text-slate-800 font-bold text-sm sm:text-base px-5 py-3.5 rounded-2xl shadow-2xs hover:border-slate-300 transition-all"
                >
                  <Activity size={18} className="text-[#d91d24]" />
                  <span>24/7 Home Sample Collection</span>
                </Link>
              </motion.div>

              {/* Phone Hotlines */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-700 pt-3 border-t border-slate-200">
                <span className="font-extrabold text-[#d91d24] flex items-center gap-1">
                  <Phone size={13} />
                  <span>Direct Hotline:</span>
                </span>
                <a href="tel:9733525031" className="font-bold hover:text-[#07478f] transition-colors">9733525031</a>
                <span className="text-slate-300">/</span>
                <a href="tel:9647393949" className="font-bold hover:text-[#07478f] transition-colors">9647393949</a>
                <span className="text-slate-300">/</span>
                <a href="tel:8927790562" className="font-bold hover:text-[#07478f] transition-colors">8927790562</a>
              </div>
            </div>

            {/* Right Column: Live MongoDB Gallery Showcase OR Pure Clinical Info Card */}
            <div className="lg:col-span-6 xl:col-span-6 flex justify-center w-full">
              {curSlide ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, x: 20 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  transition={{ duration: 0.7, delay: 0.2 }}
                  className="w-full max-w-xl bg-white border-2 border-slate-200/90 rounded-3xl p-4 sm:p-5 shadow-2xl relative flex flex-col justify-between overflow-hidden"
                  onMouseEnter={() => setIsPaused(true)}
                  onMouseLeave={() => setIsPaused(false)}
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                      <span className="text-xs font-black text-slate-900 uppercase tracking-wider">
                        Diagnostic Facility & Lab Gallery
                      </span>
                    </div>
                    <button
                      onClick={() => setLightboxOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 hover:bg-[#d91d24] hover:text-white text-slate-700 text-xs font-bold transition-all cursor-pointer shadow-2xs"
                    >
                      <Maximize2 size={13} />
                      <span>Zoom Fullscreen</span>
                    </button>
                  </div>

                  <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 shadow-md group">
                    <div
                      onClick={() => setLightboxOpen(true)}
                      className="block relative h-72 sm:h-84 md:h-96 w-full overflow-hidden cursor-zoom-in select-none"
                    >
                      <AnimatePresence initial={false} custom={direction} mode="wait">
                        <motion.div
                          key={slideIdx}
                          custom={direction}
                          variants={slideVariants}
                          initial="enter"
                          animate="center"
                          exit="exit"
                          className="absolute inset-0 w-full h-full"
                        >
                          <img
                            src={curSlide.imageUrl}
                            alt={curSlide.title}
                            className="w-full h-full object-cover sm:object-contain bg-slate-950 group-hover:scale-103 transition-transform duration-500 ease-out"
                          />
                          <div className="absolute top-3 left-3 z-10 pointer-events-none">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-black bg-slate-950/85 text-white border border-white/20 backdrop-blur-md shadow-md">
                              <Sparkles size={11} className="text-amber-400" />
                              {curSlide.category || 'Diagnostic Centre'}
                            </span>
                          </div>
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950 via-slate-950/85 to-transparent pt-14 pb-3.5 px-4 sm:px-5 pointer-events-none">
                            <h3 className="text-white font-extrabold text-sm sm:text-base leading-snug line-clamp-1">
                              {curSlide.title}
                            </h3>
                            {curSlide.description && (
                              <p className="text-slate-300 text-xs mt-1 line-clamp-2 leading-relaxed font-normal">
                                {curSlide.description}
                              </p>
                            )}
                          </div>
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handlePrev}
                        aria-label="Previous slide"
                        className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-[#d91d24] hover:text-white text-slate-700 border border-slate-200 flex items-center justify-center transition-all cursor-pointer"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <button
                        onClick={handleNext}
                        aria-label="Next slide"
                        className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-[#d91d24] hover:text-white text-slate-700 border border-slate-200 flex items-center justify-center transition-all cursor-pointer"
                      >
                        <ChevronRight size={18} />
                      </button>
                      <span className="text-[11px] font-mono text-slate-600 ml-1 font-bold">
                        {slideIdx + 1} / {galleryItems.length}
                      </span>
                    </div>

                    <Link
                      to="/gallery"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-[#d91d24] text-white text-xs sm:text-sm font-bold shadow-md transition-all"
                    >
                      <Images size={14} />
                      <span>Open Full Gallery</span>
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96, x: 20 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  transition={{ duration: 0.7, delay: 0.2 }}
                  className="w-full max-w-xl bg-white border-2 border-sky-100 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden"
                >
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center text-[#07478f]">
                        <Microscope size={20} />
                      </div>
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 block">
                          Live LIS Connected Laboratory
                        </span>
                        <h3 className="font-black text-slate-900 text-base">Instant Patient Services</h3>
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                      24/7 Active
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-6">
                    <Link
                      to="/diagnostics"
                      className="p-4 rounded-2xl bg-sky-50/70 hover:bg-sky-100/70 border border-sky-200/80 transition-all group"
                    >
                      <p className="text-xs font-black uppercase tracking-wider text-[#07478f]">Live Test Pricing</p>
                      <p className="text-sm font-bold text-slate-800 mt-1">Search All Lab Tests</p>
                      <span className="text-xs font-semibold text-sky-700 inline-flex items-center gap-1 mt-2 group-hover:translate-x-0.5 transition-transform">
                        Browse Catalog <ArrowRight size={12} />
                      </span>
                    </Link>

                    <Link
                      to="/reports"
                      className="p-4 rounded-2xl bg-rose-50/70 hover:bg-rose-100/70 border border-rose-200/80 transition-all group"
                    >
                      <p className="text-xs font-black uppercase tracking-wider text-[#d91d24]">Online Reports</p>
                      <p className="text-sm font-bold text-slate-800 mt-1">OTP Verified Download</p>
                      <span className="text-xs font-semibold text-rose-700 inline-flex items-center gap-1 mt-2 group-hover:translate-x-0.5 transition-transform">
                        Download Report <ArrowRight size={12} />
                      </span>
                    </Link>

                    <Link
                      to="/book-collection"
                      className="p-4 rounded-2xl bg-emerald-50/70 hover:bg-emerald-100/70 border border-emerald-200/80 transition-all group"
                    >
                      <p className="text-xs font-black uppercase tracking-wider text-emerald-700">Barcode Booking</p>
                      <p className="text-sm font-bold text-slate-800 mt-1">Home Sample Pickup</p>
                      <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1 mt-2 group-hover:translate-x-0.5 transition-transform">
                        Schedule Visit <ArrowRight size={12} />
                      </span>
                    </Link>

                    <Link
                      to="/doctors"
                      className="p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-all group"
                    >
                      <p className="text-xs font-black uppercase tracking-wider text-slate-600">Specialist Panel</p>
                      <p className="text-sm font-bold text-slate-800 mt-1">Consultations & OPD</p>
                      <span className="text-xs font-semibold text-slate-700 inline-flex items-center gap-1 mt-2 group-hover:translate-x-0.5 transition-transform">
                        View Specialists <ArrowRight size={12} />
                      </span>
                    </Link>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>NABL Reg. No. 02159 • ISO 9001:2015</span>
                    <Link to="/gallery" className="font-bold text-[#07478f] hover:underline inline-flex items-center gap-1">
                      <Images size={13} /> Gallery
                    </Link>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>

        {/* Affiliations Marquee */}
        <div className="relative border-t border-slate-200 bg-white/95 backdrop-blur-md py-3.5 select-none overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 mb-1.5 flex items-center justify-between text-[11px] font-bold text-slate-600 uppercase tracking-widest">
            <span className="flex items-center gap-1.5 text-[#d91d24]">
              <Award size={13} className="text-[#d91d24]" />
              NABL Accredited Reports Accepted Across Premier Medical Institutes
            </span>
            <span className="hidden sm:inline-block text-slate-400 font-normal">
              New Life Care Diagnostic Centre • Keranitola, Midnapore
            </span>
          </div>

          <div className="flex overflow-hidden relative">
            <motion.div
              animate={{ x: ['0%', '-50%'] }}
              transition={{ repeat: Infinity, duration: 25, ease: 'linear' }}
              className="flex items-center gap-6 whitespace-nowrap shrink-0"
            >
              {[...INSTITUTES, ...INSTITUTES].map((inst, i) => (
                <div
                  key={i}
                  className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 px-3.5 py-1.5 rounded-full text-xs font-semibold text-slate-700"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#d91d24]" />
                  <span className="text-slate-900 font-bold">{inst.name}</span>
                  <span className="text-slate-500 text-[10px]">({inst.badge})</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {lightboxOpen && curSlide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col max-h-[92vh]"
            >
              <div className="p-4 bg-slate-950 flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center gap-2.5">
                  <span className="px-2.5 py-0.5 rounded-md text-xs font-black bg-[#d91d24] text-white">
                    {curSlide.category}
                  </span>
                  <h3 className="text-white font-bold text-sm sm:text-base line-clamp-1">
                    {curSlide.title}
                  </h3>
                </div>
                <button
                  onClick={() => setLightboxOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-800 hover:bg-red-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="relative flex-1 bg-black flex items-center justify-center overflow-auto p-2">
                <img
                  src={curSlide.imageUrl}
                  alt={curSlide.title}
                  className="max-h-[68vh] w-auto max-w-full object-contain rounded-xl"
                />
              </div>

              <div className="p-4 bg-slate-950 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-300">
                <div>
                  <p className="font-semibold text-white">{curSlide.title}</p>
                  {curSlide.description && <p className="text-slate-400 mt-0.5">{curSlide.description}</p>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    to="/book-collection"
                    onClick={() => setLightboxOpen(false)}
                    className="px-4 py-2 bg-[#d91d24] hover:bg-red-700 text-white font-bold rounded-xl transition-colors"
                  >
                    Book Home Collection
                  </Link>
                  <Link
                    to="/gallery"
                    onClick={() => setLightboxOpen(false)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-colors"
                  >
                    View All Gallery
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
