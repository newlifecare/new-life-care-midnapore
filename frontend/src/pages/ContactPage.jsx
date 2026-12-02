import { Helmet } from 'react-helmet-async'
import { motion } from 'framer-motion'
import { MapPin, Phone, Mail } from 'lucide-react'
import PageTransition from '../components/PageTransition'
import PageHero from '../components/PageHero'

export default function ContactPage() {
  return (
    <PageTransition>
      <Helmet>
        <title>Contact Us | New Life Care Diagnostic Centre - Midnapore</title>
        <meta
          name="description"
          content="Contact New Life Care Diagnostic Centre at Keranitola, Midnapore. Call 97335 25031, email newlifecaredc@gmail.com, or view our location on Google Maps."
        />
      </Helmet>

      <PageHero
        badge="Contact"
        title="Contact Us"
        subtitle="Reach New Life Care Diagnostic Centre in Keranitola, Midnapore."
        breadcrumb={[{ label: 'Contact' }]}
      />

      <main className="bg-gradient-to-b from-[#ebf5fe]/60 via-[#f6faff] to-[#ebf5fe]/80 py-12 md:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Location, Email & Call Cards */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6" aria-label="Contact Details">
            {/* Our Location */}
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#07478f] flex items-center justify-center mb-5">
                  <MapPin className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 mb-3">Our Location</h2>
                <p className="text-slate-600 text-sm leading-relaxed mb-6">
                  Keranitola, Midnapore Railway Station Rd,
                  <br />
                  Near Mahamaya Nursing Home Lane,
                  <br />
                  Rabindra Nagar East, Midnapore, West Bengal 721101
                </p>
              </div>
              <a
                href="https://maps.app.goo.gl/PkAPTsMb1RKma7Fr9"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#07478f] hover:underline pt-4 border-t border-slate-100"
              >
                Open in Google Maps &rarr;
              </a>
            </motion.article>

            {/* Email */}
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.08 }}
              className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-sky-50 text-[#07478f] flex items-center justify-center mb-5">
                  <Mail className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 mb-3">Email</h2>
                <p className="text-slate-600 text-sm leading-relaxed mb-6 break-all">
                  newlifecaredc@gmail.com
                </p>
              </div>
              <a
                href="mailto:newlifecaredc@gmail.com"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#07478f] hover:underline pt-4 border-t border-slate-100"
              >
                Send Email &rarr;
              </a>
            </motion.article>

            {/* Call */}
            <motion.article
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.16 }}
              className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-rose-50 text-[#d91d24] flex items-center justify-center mb-5">
                  <Phone className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 mb-3">Call</h2>
                <div className="space-y-1.5 text-slate-700 text-sm font-semibold mb-6">
                  <a href="tel:9733525031" className="block hover:text-[#07478f]">
                    +91 97335 25031
                  </a>
                  <a href="tel:9647393949" className="block hover:text-[#07478f]">
                    +91 96473 93949
                  </a>
                  <a href="tel:8927790562" className="block hover:text-[#07478f]">
                    +91 89277 90562
                  </a>
                </div>
              </div>
              <a
                href="tel:9733525031"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#d91d24] hover:underline pt-4 border-t border-slate-100"
              >
                Call Now &rarr;
              </a>
            </motion.article>
          </section>

          {/* Google Map */}
          <section aria-label="Centre Map" className="bg-white rounded-3xl p-4 sm:p-6 shadow-sm border border-slate-200/80 space-y-3">
            <div className="w-full h-80 sm:h-96 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
              <iframe
                title="New Life Care Diagnostic Centre Location"
                src="https://maps.google.com/maps?q=New+Life+Care+Diagnostic+Centre+Keranitola+Midnapore+Railway+Station+Rd+near+Mahamaya+Nursing+Home+Lane+Rabindra+Nagar+East+Midnapore+West+Bengal+721101&t=&z=16&ie=UTF8&iwloc=&output=embed"
                className="w-full h-full border-0"
                loading="lazy"
                allowFullScreen
              />
            </div>
            <div className="flex justify-end">
              <a
                href="https://maps.app.goo.gl/PkAPTsMb1RKma7Fr9"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#07478f] hover:underline"
              >
                Open Exact Location in Google Maps App &rarr;
              </a>
            </div>
          </section>
        </div>
      </main>
    </PageTransition>
  )
}
