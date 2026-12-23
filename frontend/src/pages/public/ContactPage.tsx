import { useState } from 'react';
import PageHero from '@/components/common/PageHero';
import { Reveal } from '@/components/common/Reveal';
import { Phone, Mail, MapPin, Send, MessageCircle } from 'lucide-react';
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
    if (!form.consent) { setErr('Please consent to be contacted regarding your inquiry.'); return; }
    setStatus('sending');
    try { await api.post('/contact', form); setStatus('sent'); setForm({ name:'', email:'', phone:'', subject:'', category:'General inquiry', message:'', consent:false }); }
    catch (ex:any) { setErr(ex.message || 'Could not send message.'); setStatus('error'); }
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
              <form onSubmit={submit} className="bg-white border border-gold/10 shadow-card p-8 sm:p-10 rounded-sm">
                <p className="section-kicker mb-3">Send a Message</p>
                <h2 className="font-display text-3xl text-midnight mb-6">How Can We Serve You?</h2>
                {status==='sent' && <div className="mb-5 p-4 bg-green-50 border border-green-200 text-green-800 rounded-sm">Thank you. Your message has been received. We will respond as soon as possible.</div>}
                {err && <div className="mb-5 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{err}</div>}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div><label className="label-premium">Full Name</label><input className="input-premium" value={form.name} onChange={set('name')} required /></div>
                  <div><label className="label-premium">Email Address</label><input className="input-premium" type="email" value={form.email} onChange={set('email')} required /></div>
                  <div><label className="label-premium">Phone Number</label><input className="input-premium" value={form.phone} onChange={set('phone')} /></div>
                  <div><label className="label-premium">Inquiry Category</label>
                    <select className="input-premium" value={form.category} onChange={set('category')}>
                      {['Prayer request','Partnership','Donation inquiry','Event inquiry','Mission inquiry','General inquiry','Leadership communication'].map(c=><option key={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div className="mt-4"><label className="label-premium">Subject</label><input className="input-premium" value={form.subject} onChange={set('subject')} required /></div>
                <div className="mt-4"><label className="label-premium">Message</label><textarea className="input-premium min-h-[160px]" value={form.message} onChange={set('message')} required /></div>
                <label className="flex items-start gap-3 text-sm text-midnight/70 mt-5"><input type="checkbox" className="mt-1 accent-[#C9A34E]" checked={form.consent} onChange={set('consent')} /><span>I consent to Altar at the Gates Ministries contacting me regarding this inquiry.</span></label>
                <button disabled={status==='sending'} className="btn-gold mt-6 disabled:opacity-60"><Send size={16} /> {status==='sending' ? 'Sending...' : 'Send Message'}</button>
              </form>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}

