import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Stethoscope,
  Building2,
  ArrowRight,
  Award,
} from 'lucide-react';
import { getDoctors } from '../../services/api';

function getInitials(name = '') {
  return name
    .replace(/^Dr\.\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');
}

export default function DoctorAffiliationSpotlight() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    getDoctors()
      .then((data) => {
        if (mounted && Array.isArray(data)) {
          setDoctors(data);
        }
      })
      .catch(() => {
        if (mounted) setDoctors([]);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const featured = doctors.slice(0, 6);

  return (
    <section className="py-16 md:py-24 bg-gradient-to-b from-white/70 via-[#ebf5fe]/80 to-white/70 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-xs font-black uppercase tracking-wider mb-3">
              <Award size={13} className="text-rose-600" />
              <span>Specialist Medical Panel</span>
            </div>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black font-nunito text-slate-900 tracking-tight leading-tight">
              Consult Specialists From{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-600 via-red-500 to-sky-600">
                Renowned Institutes
              </span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-3 leading-relaxed">
              Consult visiting surgeons and physicians right here in Keranitola, Midnapore. All profiles and schedules are synced live from our clinical database.
            </p>
          </div>

          <Link
            to="/doctors"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 px-5 py-3 rounded-xl transition-all shadow-md shrink-0 self-start md:self-auto"
          >
            <span>{doctors.length > 0 ? `View All ${doctors.length} Specialists` : 'View Specialists'}</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Specialists Cards Grid (Strictly from MongoDB) */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white border border-slate-200 rounded-3xl p-6 h-52 animate-pulse" />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-8 text-center mb-10 shadow-xs">
            <Stethoscope className="w-10 h-10 text-sky-500 mx-auto mb-3" />
            <h3 className="font-bold text-slate-800 text-base mb-1">Specialist Chamber Directory</h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-lg mx-auto">
              Visiting specialist profiles are updated by the centre administrator. Call reception at{' '}
              <a href="tel:9733525031" className="text-[#07478f] font-bold hover:underline">97335 25031</a>{' '}
              for today’s chamber schedule.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {featured.map((doc, idx) => {
              const photo = doc.imageUrl || doc.image;
              const scheduleText =
                Array.isArray(doc.schedule) && doc.schedule.length > 0
                  ? `${doc.schedule[0].day}: ${doc.schedule[0].time}`
                  : null;

              return (
                <motion.div
                  key={doc._id || doc.id || doc.name}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className="bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-3xl p-6 transition-all hover:shadow-xl hover:-translate-y-1 flex flex-col justify-between group"
                >
                  <div>
                    <div className="flex items-start gap-4 mb-4">
                      {photo ? (
                        <div className="relative w-16 h-16 rounded-2xl overflow-hidden shrink-0 border-2 border-white shadow-md bg-white">
                          <img
                            src={photo}
                            alt={doc.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      ) : (
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#07478f] to-sky-600 text-white flex items-center justify-center shrink-0 border-2 border-white shadow-md font-black text-lg">
                          {getInitials(doc.name)}
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        {doc.experience && (
                          <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border bg-sky-50 text-sky-700 border-sky-200 inline-block mb-1">
                            {doc.experience}
                          </span>
                        )}
                        <h3 className="text-lg font-black font-nunito text-slate-900 group-hover:text-rose-600 transition-colors leading-tight">
                          {doc.name}
                        </h3>
                        <p className="text-xs font-bold text-sky-700 leading-tight mt-0.5">
                          {doc.specialization}
                        </p>
                        <p className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                          {doc.qualification}
                        </p>
                      </div>
                    </div>

                    {doc.about && (
                      <p className="text-xs text-slate-600 leading-relaxed mb-4 bg-white border border-slate-200/80 rounded-xl p-3 shadow-2xs line-clamp-3">
                        {doc.about}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-200 flex items-center justify-between text-xs gap-2">
                    {scheduleText ? (
                      <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1 truncate">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                        <span className="truncate">{scheduleText}</span>
                      </span>
                    ) : (
                      <span />
                    )}

                    <Link
                      to={`/book-collection?doctor=${encodeURIComponent(doc.name)}`}
                      className="font-bold text-rose-600 hover:text-rose-700 group-hover:translate-x-0.5 transition-transform inline-flex items-center gap-1 shrink-0"
                    >
                      <span>Book Home Collection</span>
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Institution Affiliation Bar */}
        <div className="bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="flex items-center gap-4 text-center md:text-left">
            <div className="w-12 h-12 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
              <Building2 size={24} className="text-cyan-300" />
            </div>
            <div>
              <h4 className="font-extrabold text-base sm:text-lg">
                Official Visiting Chamber Schedule at Keranitola
              </h4>
              <p className="text-xs text-slate-300 mt-0.5">
                Chamber schedules are updated regularly. Call reception at 097335 25031 / 96473 93949 to secure your consultation token.
              </p>
            </div>
          </div>

          <Link
            to="/doctors"
            className="bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-xl transition-all shadow-lg shadow-rose-600/30 shrink-0"
          >
            Check Complete Schedule
          </Link>
        </div>
      </div>
    </section>
  );
}
