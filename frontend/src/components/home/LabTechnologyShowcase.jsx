import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Cpu,
  Microscope,
  Activity,
  CheckCircle2,
  ArrowRight,
  HeartPulse,
  ShieldCheck,
} from 'lucide-react'
import { getGallery } from '../../services/api'

const TECH_CAPABILITIES = [
  {
    id: 'biochem',
    name: 'Automated Biochemistry Suite',
    category: 'Clinical Chemistry',
    speed: 'Robotic Liquid Sensing',
    icon: Cpu,
    description:
      'High-throughput computerized spectrophotometric analyzer performing liver enzymes, kidney markers, lipid fractions, and electrolytes with automated robotic pipetting.',
    specs: [
      { label: 'Sample Pipetting', val: 'Robotic Liquid Sensor' },
      { label: 'Quality Control', val: 'Daily Dual Calibration' },
      { label: 'Interface', val: 'Bi-directional LIS Sync' },
      { label: 'Accreditation', val: 'NABL M(EL)T Reg. 02159' },
    ],
  },
  {
    id: 'cellcounter',
    name: '5-Part Hematology Laser Counter',
    category: 'Blood Morphology',
    speed: 'Automated Cell Count',
    icon: Microscope,
    description:
      'Multi-angle laser flow cytometry cell counter measuring complete blood counts, differentials, and platelet indices corroborated by pathologist smear review.',
    specs: [
      { label: 'Technology', val: 'Multi-Angle Laser Flow' },
      { label: 'Platelet Precision', val: 'Optical & Impedance' },
      { label: 'Verification', val: 'Pathologist Reviewed' },
      { label: 'Barcode', val: 'Automated Tube Tracking' },
    ],
  },
  {
    id: 'neuro',
    name: 'Digital EEG & NCV Electrophysiology',
    category: 'Neuro-Diagnostics',
    speed: 'Dedicated Neuro Bay',
    icon: Activity,
    description:
      'Dedicated electrophysiological station conducting computerized electroencephalography (EEG) and Nerve Conduction Velocity (NCV) studies.',
    specs: [
      { label: 'Channels', val: '32-Channel Digital Mapping' },
      { label: 'Stimulator', val: 'Dual Isolated Current' },
      { label: 'Waveform Analysis', val: 'Computerized Graphing' },
      { label: 'Reporting', val: 'Same-Day Digital Report' },
    ],
  },
  {
    id: 'cardiac',
    name: 'Cardiology Bay & 24/7 Oxygen Support',
    category: 'Emergency & Cardiology',
    speed: '24/7 Available',
    icon: HeartPulse,
    description:
      'Computerized 12-lead digital ECG, 24-hour ambulatory Holter monitoring, Pulmonary Function Testing (PFT), and 24/7 stocked medical oxygen cylinders.',
    specs: [
      { label: 'ECG Engine', val: '12-Lead Digital Strip' },
      { label: 'Holter Unit', val: '24-Hr Ambulatory' },
      { label: 'Oxygen Supply', val: '24 Hours / 365 Days' },
      { label: 'Dispatch', val: 'Midnapore Town Service' },
    ],
  },
]

export default function LabTechnologyShowcase() {
  const [selectedId, setSelectedId] = useState(TECH_CAPABILITIES[0].id)
  const [equipmentPhotos, setEquipmentPhotos] = useState([])

  useEffect(() => {
    let mounted = true
    getGallery('Equipment')
      .then((data) => {
        if (mounted && Array.isArray(data)) {
          setEquipmentPhotos(data.filter((item) => Boolean(item.imageUrl)))
        }
      })
      .catch(() => {})
    return () => {
      mounted = false
    }
  }, [])

  const activeIndex = Math.max(0, TECH_CAPABILITIES.findIndex((m) => m.id === selectedId))
  const active = TECH_CAPABILITIES[activeIndex] || TECH_CAPABILITIES[0]
  const ActiveIcon = active.icon
  const matchedPhoto = equipmentPhotos[activeIndex] || equipmentPhotos[0] || null

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-[#ebf5ff]/60 via-white/80 to-[#f0f7fe]/60 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-700 text-xs font-black uppercase tracking-wider mb-3">
              <Cpu size={13} className="text-sky-600" />
              <span>Diagnostic Engineering Standards</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black font-nunito text-slate-900 tracking-tight leading-tight">
              Inside Our{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-600 to-sky-600">
                Automated NABL Testing
              </span>{' '}
              Floor
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-3 leading-relaxed">
              Automated analyzers operating 24/7 at Keranitola, Midnapore with daily quality control calibrations and direct LIS interfacing.
            </p>
          </div>

          <Link
            to="/gallery"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-4 py-2.5 rounded-xl transition-all shrink-0 self-start md:self-auto"
          >
            <span>Explore Photo Gallery</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          {TECH_CAPABILITIES.map((m) => {
            const isSel = m.id === selectedId
            return (
              <button
                key={m.id}
                onClick={() => setSelectedId(m.id)}
                className={`p-4 rounded-2xl text-left transition-all cursor-pointer border ${
                  isSel
                    ? 'bg-slate-900 text-white border-slate-900 shadow-lg shadow-slate-900/20'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200/80'
                }`}
              >
                <span className={`text-[10px] font-black uppercase tracking-wider block ${isSel ? 'text-rose-400' : 'text-slate-400'}`}>
                  {m.category}
                </span>
                <h4 className="font-bold text-xs sm:text-sm leading-snug mt-1 truncate">
                  {m.name}
                </h4>
                <span className={`text-[11px] font-semibold block mt-2 ${isSel ? 'text-sky-300' : 'text-emerald-700'}`}>
                  {m.speed}
                </span>
              </button>
            )
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
            className="bg-slate-50 border border-slate-200 rounded-3xl overflow-hidden shadow-sm"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="lg:col-span-5 relative h-64 sm:h-80 lg:h-96 w-full overflow-hidden bg-gradient-to-br from-slate-900 via-[#07478f] to-slate-900 flex items-center justify-center">
                {matchedPhoto ? (
                  <>
                    <img
                      src={matchedPhoto.imageUrl}
                      alt={matchedPhoto.title || active.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none" />
                    <div className="absolute bottom-4 left-4 right-4 text-white pointer-events-none">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-950/80 text-cyan-300 border border-white/20">
                        {matchedPhoto.category}
                      </span>
                      <h4 className="font-bold text-sm sm:text-base mt-1 text-white">{matchedPhoto.title}</h4>
                    </div>
                  </>
                ) : (
                  <div className="p-8 text-center text-white flex flex-col items-center">
                    <div className="w-20 h-20 rounded-3xl bg-white/10 border border-white/20 flex items-center justify-center mb-4">
                      <ActiveIcon size={38} className="text-cyan-300" />
                    </div>
                    <span className="text-[11px] font-black uppercase tracking-widest text-cyan-300 mb-1">
                      {active.category}
                    </span>
                    <h4 className="font-extrabold text-lg max-w-xs">{active.name}</h4>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs text-emerald-300 font-semibold">
                      <ShieldCheck size={14} /> LIS Bi-Directional Connected
                    </span>
                  </div>
                )}
              </div>

              <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-black uppercase tracking-wider text-rose-600">
                      {active.category}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      {active.speed}
                    </span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-black font-nunito text-slate-900 mb-3 leading-tight">
                    {active.name}
                  </h3>

                  <p className="text-slate-600 text-sm leading-relaxed mb-6">
                    {active.description}
                  </p>

                  <div className="grid grid-cols-2 gap-3 mb-6">
                    {active.specs.map((sp, idx) => (
                      <div key={idx} className="bg-white border border-slate-200/80 rounded-xl p-3 shadow-2xs">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                          {sp.label}
                        </span>
                        <strong className="text-xs font-bold text-slate-800 block mt-0.5">
                          {sp.val}
                        </strong>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-200 text-xs">
                  <span className="text-slate-500 font-medium inline-flex items-center gap-1.5">
                    <CheckCircle2 size={14} className="text-emerald-600" />
                    Daily multi-level calibration protocols
                  </span>
                  <Link
                    to="/book-collection"
                    className="font-bold text-rose-600 hover:text-rose-700 inline-flex items-center gap-1"
                  >
                    <span>Book Testing Now</span>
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
