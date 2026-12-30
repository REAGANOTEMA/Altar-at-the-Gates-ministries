import { useState } from 'react';
import PageHero from '@/components/common/PageHero';
import { Reveal, SectionHeading } from '@/components/common/Reveal';
import { Quote, Send, CheckCircle2, AlertCircle, RefreshCw, MessageSquarePlus } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { api } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import type { Testimony } from '@/types';

export default function TestimoniesPage() {
  const { data, loading, error, reload } = useApi<Testimony[]>('/testimonies', []);
  const { user } = useAuth();
  const items = (data || []).filter(t => t.status === 'approved');

  const [form, setForm] = useState({ name: user?.name || '', location: user?.country || '', content: '', consent: false });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError('');
    setSuccess('');
    const content = form.content.trim();
    if (form.name.trim().length < 2) { setFormError('Enter your name (at least 2 characters).'); return; }
    if (content.length < 20) { setFormError('Please share at least 20 characters so we can understand what God has done.'); return; }
    if (content.length > 3000) { setFormError('Testimonies can be at most 3000 characters.'); return; }
    if (!form.consent) { setFormError('Please confirm that the ministry team may review and publish your testimony.'); return; }
    setSaving(true);
    try {
      const result = await api.post<{ message?: string }>('/testimonies', {
        name: form.name.trim(), location: form.location.trim(), content, consent: form.consent,
      });
      setSuccess(result?.message || 'Thank you. Your testimony has been submitted and is pending review by the ministry team.');
      setForm(prev => ({ ...prev, content: '', consent: false }));
    } catch (caught: any) {
      setFormError(caught.message || 'Unable to submit your testimony right now. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHero image={`${import.meta.env.BASE_URL}imgs/altar-members-prayer-watchers.jpeg`} kicker="Testimonies" title="God at Work Through the Altar" subtitle="Stories of transformation, answered prayer, and divine encounters." />
      <section className="py-20 sm:py-28 bg-pearl">
        <div className="container-shell">
          <Reveal><SectionHeading kicker="Witnesses of Grace" title="Testimonies of Transformation" text="These testimonies glorify God and encourage faith. Members can submit testimonies for review by ministry administrators." /></Reveal>

          {error && (
            <div role="alert" className="mb-8 max-w-2xl mx-auto p-4 bg-red-50 border border-red-200 text-red-700 rounded-sm flex flex-col sm:flex-row sm:items-center gap-3">
              <span className="flex items-start gap-2 flex-1"><AlertCircle size={18} className="mt-0.5 shrink-0" /><span>{error}</span></span>
              <button type="button" onClick={reload} className="btn-outline-gold !py-2 !px-4 !min-h-0 text-sm inline-flex items-center gap-2 self-start sm:self-auto"><RefreshCw size={14} /> Retry</button>
            </div>
          )}

          {loading && items.length === 0 ? (
            <div className="text-center py-16 bg-white border border-gold/10 rounded-sm mb-12"><p className="text-midnight/60">Loading testimonies…</p></div>
          ) : items.length > 0 ? (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6 mb-14">
              {items.map((t, i) => (
                <Reveal key={t.id} delay={i * 0.05}>
                  <div className="card-premium p-8 h-full">
                    <Quote className="text-gold/40 mb-4" size={28} />
                    <p className="text-midnight/75 leading-relaxed mb-6 italic whitespace-pre-line">"{t.content}"</p>
                    <div className="gold-rule mb-4" />
                    <p className="font-semibold text-midnight">{t.name}</p>
                    <p className="text-midnight/50 text-sm">{t.location || 'Altar at the Gates Ministries'}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          ) : !error ? (
            <div className="text-center py-16 bg-white border border-gold/10 rounded-sm mb-14">
              <Quote className="mx-auto text-gold/40 mb-4" size={40} />
              <h3 className="font-display text-2xl text-midnight mb-2">No Testimonies Published Yet</h3>
              <p className="text-midnight/60">Be the first to share what God has done. Submitted testimonies appear here once reviewed by the ministry team.</p>
            </div>
          ) : null}

          <Reveal>
            <div className="max-w-3xl mx-auto bg-white border border-gold/10 shadow-card rounded-sm p-8 sm:p-10">
              <div className="flex items-center gap-3 mb-3"><MessageSquarePlus className="text-gold" size={24} /><h2 className="font-display text-3xl text-midnight">Share Your Testimony</h2></div>
              <div className="gold-rule mb-6" />
              <p className="text-midnight/65 mb-6">Tell us how God has worked in your life through prayer, missions, or ministry gatherings. Every submission is reviewed by the ministry team before it is published.</p>

              {success && <div role="status" className="mb-5 p-4 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm flex items-start gap-2"><CheckCircle2 size={18} className="mt-0.5 shrink-0" /><span>{success}</span></div>}
              {formError && <div role="alert" className="mb-5 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-start gap-2"><AlertCircle size={18} className="mt-0.5 shrink-0" /><span>{formError}</span></div>}

              <form onSubmit={submit} className="space-y-5" noValidate>
                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="testimony-name" className="label-premium">Your Name *</label>
                    <input id="testimony-name" className="input-premium" value={form.name} onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))} maxLength={120} required />
                  </div>
                  <div>
                    <label htmlFor="testimony-location" className="label-premium">Location (optional)</label>
                    <input id="testimony-location" className="input-premium" value={form.location} onChange={e => setForm(prev => ({ ...prev, location: e.target.value }))} maxLength={180} placeholder="City / Country" />
                  </div>
                </div>
                <div>
                  <label htmlFor="testimony-content" className="label-premium">Your Testimony *</label>
                  <textarea id="testimony-content" className="input-premium min-h-[140px]" value={form.content} onChange={e => setForm(prev => ({ ...prev, content: e.target.value }))} maxLength={3000} required placeholder="Share what God has done…" />
                  <p className="text-xs text-midnight/45 mt-1">{form.content.trim().length} / 3000 characters (minimum 20)</p>
                </div>
                <label className="flex items-start gap-2 text-sm text-midnight/75">
                  <input type="checkbox" className="accent-[#C9A34E] w-4 h-4 mt-0.5" checked={form.consent} onChange={e => setForm(prev => ({ ...prev, consent: e.target.checked }))} />
                  <span>I confirm this testimony is true and consent to the ministry team reviewing and publishing it on this website.</span>
                </label>
                <button type="submit" disabled={saving} className="btn-gold disabled:opacity-60 inline-flex items-center gap-2">
                  <Send size={16} /> {saving ? 'Submitting…' : 'Submit Testimony for Review'}
                </button>
              </form>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
