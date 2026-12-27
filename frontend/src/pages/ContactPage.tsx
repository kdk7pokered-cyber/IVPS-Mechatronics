import React, { useState } from 'react';
import {
  Mail, Phone, MapPin, Send, CheckCircle2, Clock, ShieldCheck
} from 'lucide-react';
import { motion } from 'framer-motion';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { BlueprintBackdrop, MagneticButton, Reveal } from '../components/motion/MotionPrimitives';

export const ContactPage: React.FC = () => {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [company, setCompany] = useState('');
  const [industry, setIndustry] = useState('Precision CNC & Manufacturing');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 10) {
      showToast('Please provide at least 10 characters in your inquiry message.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.submitContactInquiry({
        name,
        email,
        phone: phone.trim() || undefined,
        company: company.trim() || undefined,
        subject,
        industry,
        message
      });
      setSubmittedTicket(res.id);
      showToast('Inquiry submitted! Our Pune corporate desk will respond shortly.', 'success');
      setName('');
      setEmail('');
      setPhone('');
      setCompany('');
      setSubject('');
      setMessage('');
    } catch (err: any) {
      showToast(err.message || 'Unable to submit contact inquiry', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-16 pb-16">
      <section className="relative pt-14 pb-16 border-b border-slate-800/80 industrial-gradient-hero overflow-hidden">
        <BlueprintBackdrop />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono font-bold uppercase tracking-wider">
            <Mail className="w-3.5 h-3.5" />
            Contact IVPS Mechatronics
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-black text-white leading-tight">
            Connect With Our Industrial Desk
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Reach out for machinery procurement advisory, certified broker onboarding, enterprise line liquidations, or technical support.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Corporate Info */}
        <Reveal className="lg:col-span-5 space-y-6">
          <div className="titanium-panel rounded-3xl p-6 sm:p-8 space-y-6">
            <h2 className="font-display text-xl font-bold text-white border-b border-slate-800/80 pb-4">
              Corporate Office & Desk
            </h2>

            <div className="space-y-5 text-xs">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <div className="font-bold text-white text-sm">Headquarters</div>
                  <p className="text-slate-400 mt-0.5 leading-relaxed">
                    IVPS Mechatronics Towers, Industrial Zone, Bhosari MIDC, Pune, Maharashtra 411026
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <div className="font-bold text-white text-sm">Direct Telephone</div>
                  <p className="text-slate-300 font-mono mt-0.5">+91 20 4589 7700</p>
                  <p className="text-slate-400 font-mono">+91 98200 11223</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <div className="font-bold text-white text-sm">Email Desk</div>
                  <a href="mailto:contact@ivpsmechatronics.com" className="text-amber-400 font-mono mt-0.5 block hover:underline">
                    contact@ivpsmechatronics.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <div className="font-bold text-white text-sm">Operations Hours</div>
                  <p className="text-slate-400 mt-0.5">Monday – Saturday, 09:00 AM – 07:00 PM IST</p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/85 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                All inquiries are stored directly in our operations database and reviewed by the IVPS Mechatronics desk.
              </span>
            </div>
          </div>
        </Reveal>

        {/* Right Contact Form */}
        <Reveal delay={0.1} className="lg:col-span-7">
          <div className="titanium-panel rounded-3xl p-6 sm:p-8">
            {submittedTicket ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-12 text-center space-y-4"
              >
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-display text-2xl font-black text-white">Inquiry Received</h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
                  Your message has been logged under Reference <strong className="font-mono text-amber-400">#INQ-{submittedTicket}</strong>. Our industrial team will contact you shortly.
                </p>
                <button
                  onClick={() => setSubmittedTicket(null)}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition"
                >
                  Send Another Inquiry
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5 text-xs">
                <div className="border-b border-slate-800/80 pb-4">
                  <h2 className="font-display text-xl font-bold text-white">Send an Enquiry</h2>
                  <p className="text-slate-400 mt-0.5">
                    Fill in your project or equipment requirements below.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono font-bold text-slate-400 uppercase mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      placeholder="e.g. Rajesh Deshmukh"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-mono font-bold text-slate-400 uppercase mb-1.5">
                      Work Email *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="name@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono font-bold text-slate-400 uppercase mb-1.5">
                      Mobile / Phone
                    </label>
                    <input
                      type="tel"
                      placeholder="+91 98200 00000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-mono font-bold text-slate-400 uppercase mb-1.5">
                      Company / Plant Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Precision Auto Components"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono font-bold text-slate-400 uppercase mb-1.5">
                      Industry Sector
                    </label>
                    <select
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                    >
                      <option>Precision CNC & Manufacturing</option>
                      <option>Automotive & Component Plants</option>
                      <option>Sheet Metal & Laser Fabrication</option>
                      <option>Construction & Infrastructure</option>
                      <option>Power & Compressed Air Utilities</option>
                      <option>Agricultural Mechanization</option>
                      <option>Broker / Dealer Partnership</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono font-bold text-slate-400 uppercase mb-1.5">
                      Subject *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      placeholder="e.g. 5-Axis VMC Sourcing Request"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono font-bold text-slate-400 uppercase mb-1.5">
                    Message / Specifications *
                  </label>
                  <textarea
                    rows={4}
                    required
                    minLength={10}
                    placeholder="Describe machine capacities, budget in INR, target plant location, or broker onboarding inquiry..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-2xl p-4 text-white focus:outline-none"
                  />
                </div>

                <MagneticButton
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}</span>
                </MagneticButton>
              </form>
            )}
          </div>
        </Reveal>
      </section>
    </div>
  );
};
