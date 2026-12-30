import { useState } from 'react';
import PageHero from '@/components/common/PageHero';
import { Reveal } from '@/components/common/Reveal';
import { Phone, Mail, MapPin, Send, MessageCircle, HeartHandshake, CheckCircle2, AlertCircle, Lock } from 'lucide-react';
import { api } from '@/services/api';
import { useSite } from '@/contexts/SiteContext';

export default function ContactPage() {
  const { settings } = useSite();
  const [form, setForm] = useState({ name:'', email:'', phone:'', subject:'', category:'General inquiry', message:'', consent:false });
  const [status, setStatus] = useState<'idle'|'sending'|'sent'|'error'>('idle');
  const [err, setErr] = useState('');
  const set = (k:string) => (e:any) => setForm(f=>({...f,[k]: e.target.type==='checkbox'?e.target.checked:e.target.value}));
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr('');
    if (form.name.trim().length < 2) { setErr('Enter your full name.'); setStatus('error'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) { setErr('Enter a valid email address.'); setStatus('error'); return; }
    if (form.message.trim().length < 5) { setErr('Write a message of at least 5 characters.'); setStatus('error'); return; }
    if (!form.consent) { setErr('Please consent to be contacted regarding your inquiry.'); setStatus('error'); return; }
    setStatus('sending');
    try {
      await api.post('/contact', form);
      setStatus('sent');
      setForm({ name:'', email:'', phone:'', subject:'', category:'General inquiry', message:'', consent:false });
    } catch (ex:any) { setErr(ex.message || 'Could not send message. Please try again.'); setStatus('error'); }
  };

  const [prayer, setPrayer] = useState({ name:'', email:'', phone:'', category:'General', request:'', is_confidential:false });
  const [prayerStatus, setPrayerStatus] = useState<'idle'|'sending'|'sent'|'error'>('idle');
  const [prayerErr, setPrayerErr] = useState('');
  const setPrayerField = (k:string) => (e:any) => setPrayer(p=>({...p,[k]: e.target.type==='checkbox'?e.target.checked:e.target.value}));
  const submitPrayer = async (e: React.FormEvent) => {
    e.preventDefault(); setPrayerErr('');
    if (prayer.name.trim().length < 2) { setPrayerErr('Enter your name (at least 2 characters).'); setPrayerStatus('error'); return; }
    if (prayer.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(prayer.email.trim())) { setPrayerErr('Enter a valid email address or leave it blank.'); setPrayerStatus('error'); return; }
    if (prayer.request.trim().length < 5) { setPrayerErr('Please write your prayer request (at least 5 characters).'); setPrayerStatus('error'); return; }
    setPrayerStatus('sending');
    try {
      const res = await api.post<{ message?: string }>('/prayer-requests', {
        name: prayer.name.trim(), email: prayer.email.trim(), phone: prayer.phone.trim(), category: prayer.category, request: prayer.request.trim(), is_confidential: prayer.is_confidential,
      });
      setPrayerStatus('sent');
      setPrayerErr(res?.message || '');
      setPrayer({ name:'', email:'', phone:'', category:'General', request:'', is_confidential:false });
    } catch (ex:any) { setPrayerErr(ex.message || 'Could not submit your prayer request. Please try again.'); setPrayerStatus('error'); }
  };

  return (
    <>
      <PageHero image={`${import.meta.env.BASE_URL}imgs/prayer-room.jpeg`} kicker="Contact" title="Get in Touch" subtitle="We would love to hear from you. Reach out for prayer, partnership, missions, or ministry inquiries." />
      <section className="py-20 sm:py-24 bg-pearl">
        <div className="container-shell grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <Reveal>
              <div className="bg-midnight text-ivory p-8 sm:p-10 rounded-sm h-full">
                <p className="section-kicker mb-3">Contact Information</p>
                <h2 className="font-display text-3xl mb-6">Altar at the Gates Ministries Uganda</h2>
                <div className="space-y-5 text-ivory/80">
                  <div className="flex gap-4"><MapPin className="text-gold flex-shrink-0 mt-1" size={18} /><div><p>{settings.address}</p><p className="text-ivory/55 mt-1">Headquarters: {settings.headquarters}</p></div></div>
                  <div className="flex gap-4"><Phone className="text-gold flex-shrink-0 mt-1" size={18} /><div><a href={`tel:${settings.phone_primary}`} className="block hover:text-gold">{settings.phone_primary}</a><a href={`tel:${settings.phone_secondary}`} className="block hover:text-gold">{settings.phone_secondary}</a></div></div>
                  <div className="flex gap-4"><Mail className="text-gold flex-shrink-0 mt-1" size={18} /><a href={`mailto:${settings.email}`} className="hover:text-gold break-all">{settings.email}</a></div>
                </div>
                <div className="mt-8 flex gap-3">
                  <a href={`tel:${settings.phone_primary}`} className="btn-gold !px-5 !py-3 text-sm"><Phone size={15} /> Call</a>
                  <a href={`https://wa.me/256787427243`} target="_blank" rel="noreferrer" className="btn-outline-light !px-5 !py-3 text-sm"><MessageCircle size={15} /> WhatsApp</a>
                </div>
                <div className="mt-10 border-t border-white/10 pt-8">
                  <p className="font-display text-xl text-gold mb-2">Office Hours for Inquiries</p>
                  <p className="text-ivory/65 text-sm leading-relaxed">Our team responds to messages, prayer requests, and partnership inquiries as promptly as possible.</p>
                </div>
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-7">
            <Reveal delay={0.1}>
              <form onSubmit={submit} className="bg-white border border-gold/10 shadow-card p-8 sm:p-10 rounded-sm" noValidate>
                <p className="section-kicker mb-3">Send a Message</p>
                <h2 className="font-display text-3xl text-midnight mb-6">How Can We Serve You?</h2>
                {status==='sent' && <div role="status" className="mb-5 p-4 bg-green-50 border border-green-200 text-green-800 rounded-sm flex items-start gap-2"><CheckCircle2 size={18} className="mt-0.5 shrink-0" /><span>Thank you. Your message has been received. We will respond as soon as possible.</span></div>}
                {status==='error' && err && <div role="alert" className="mb-5 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-start gap-2"><AlertCircle size={18} className="mt-0.5 shrink-0" /><span>{err}</span></div>}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div><label className="label-premium" htmlFor="contact-name">Full Name *</label><input id="contact-name" className="input-premium" value={form.name} onChange={set('name')} maxLength={180} required /></div>
                  <div><label className="label-premium" htmlFor="contact-email">Email Address *</label><input id="contact-email" className="input-premium" type="email" value={form.email} onChange={set('email')} maxLength={180} required /></div>
                  <div><label className="label-premium" htmlFor="contact-phone">Phone Number</label><input id="contact-phone" className="input-premium" value={form.phone} onChange={set('phone')} maxLength={60} /></div>
                  <div><label className="label-premium" htmlFor="contact-category">Inquiry Category</label>
                    <select id="contact-category" className="input-premium" value={form.category} onChange={set('category')}>
                      {['Prayer request','Partnership','Donation inquiry','Event inquiry','Mission inquiry','General inquiry','Leadership communication'].map(c=><option key={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div className="mt-4"><label className="label-premium" htmlFor="contact-subject">Subject *</label><input id="contact-subject" className="input-premium" value={form.subject} onChange={set('subject')} maxLength={200} required /></div>
                <div className="mt-4"><label className="label-premium" htmlFor="contact-message">Message *</label><textarea id="contact-message" className="input-premium min-h-[160px]" value={form.message} onChange={set('message')} maxLength={5000} required /></div>
                <label className="flex items-start gap-3 text-sm text-midnight/70 mt-5"><input type="checkbox" className="mt-1 accent-[#C9A34E]" checked={form.consent} onChange={set('consent')} /><span>I consent to Altar at the Gates Ministries contacting me regarding this inquiry.</span></label>
                <button type="submit" disabled={status==='sending'} className="btn-gold mt-6 disabled:opacity-60"><Send size={16} /> {status==='sending' ? 'Sending...' : 'Send Message'}</button>
              </form>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24 bg-ivory border-t border-gold/10">
        <div className="container-shell max-w-3xl">
          <Reveal>
            <form onSubmit={submitPrayer} className="bg-white border border-gold/10 shadow-card p-8 sm:p-10 rounded-sm" noValidate>
              <div className="flex items-center gap-3 mb-3"><HeartHandshake className="text-gold" size={24} /><p className="section-kicker !mb-0">Prayer Wall</p></div>
              <h2 className="font-display text-3xl text-midnight mb-3">Submit a Prayer Request</h2>
              <div className="gold-rule mb-5" />
              <p className="text-midnight/65 mb-6">Our intercessors and prayer team will stand with you. Choose confidential if you would prefer your request to remain private to the pastoral team.</p>
              {prayerStatus==='sent' && <div role="status" className="mb-5 p-4 bg-green-50 border border-green-200 text-green-800 rounded-sm flex items-start gap-2"><CheckCircle2 size={18} className="mt-0.5 shrink-0" /><span>{prayerErr || 'Prayer request submitted. Our team will stand with you in prayer.'}</span></div>}
              {prayerStatus==='error' && prayerErr && <div role="alert" className="mb-5 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-start gap-2"><AlertCircle size={18} className="mt-0.5 shrink-0" /><span>{prayerErr}</span></div>}
              <div className="grid sm:grid-cols-2 gap-4">
                <div><label className="label-premium" htmlFor="prayer-name">Your Name *</label><input id="prayer-name" className="input-premium" value={prayer.name} onChange={setPrayerField('name')} maxLength={180} required /></div>
                <div><label className="label-premium" htmlFor="prayer-email">Email (optional)</label><input id="prayer-email" className="input-premium" type="email" value={prayer.email} onChange={setPrayerField('email')} maxLength={180} /></div>
                <div><label className="label-premium" htmlFor="prayer-phone">Phone (optional)</label><input id="prayer-phone" className="input-premium" value={prayer.phone} onChange={setPrayerField('phone')} maxLength={60} /></div>
                <div><label className="label-premium" htmlFor="prayer-category">Prayer Category</label>
                  <select id="prayer-category" className="input-premium" value={prayer.category} onChange={setPrayerField('category')}>
                    {['General','Healing','Family','Deliverance','Salvation','Provision','Missions','Nations','Thanksgiving'].map(c=><option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div className="mt-4"><label className="label-premium" htmlFor="prayer-request">Prayer Request *</label><textarea id="prayer-request" className="input-premium min-h-[130px]" value={prayer.request} onChange={setPrayerField('request')} maxLength={4000} required placeholder="Share your prayer request…" /></div>
              <label className="flex items-start gap-3 text-sm text-midnight/70 mt-4"><input type="checkbox" className="mt-1 accent-[#C9A34E]" checked={prayer.is_confidential} onChange={setPrayerField('is_confidential')} /><span className="inline-flex items-start gap-2"><Lock size={15} className="mt-0.5 text-gold-dark flex-shrink-0" /> Keep this request confidential to the pastoral prayer team.</span></label>
              <button type="submit" disabled={prayerStatus==='sending'} className="btn-gold mt-6 disabled:opacity-60"><HeartHandshake size={16} /> {prayerStatus==='sending' ? 'Submitting...' : 'Submit Prayer Request'}</button>
            </form>
          </Reveal>
        </div>
      </section>
    </>
  );
}
