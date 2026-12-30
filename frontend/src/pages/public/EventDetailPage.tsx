import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import { Reveal } from '@/components/common/Reveal';
import MediaPlaceholder from '@/components/common/MediaPlaceholder';
import { Calendar, MapPin, Clock, ArrowRight, CheckCircle2, AlertCircle, MessageSquare, Send, Users } from 'lucide-react';
import { useApi } from '@/hooks/useApi';
import { api } from '@/services/api';
import { formatDate } from '@/utilities/format';
import { useAuth } from '@/contexts/AuthContext';
import type { EventItem } from '@/types';

type EventComment = { id: number; name: string; comment: string; created_at: string };

export default function EventDetailPage() {
  const { slug } = useParams();
  const { data, loading, error } = useApi<EventItem | null>(`/events/${slug}`, null);
  const { user } = useAuth();
  const e = data;

  const [reg, setReg] = useState({ name: '', email: '', phone: '', country: '', notes: '', consent: false });
  const [regSaving, setRegSaving] = useState(false);
  const [regError, setRegError] = useState('');
  const [regSuccess, setRegSuccess] = useState('');

  const [comments, setComments] = useState<EventComment[]>([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsError, setCommentsError] = useState('');
  const [commentName, setCommentName] = useState(user?.name || '');
  const [commentText, setCommentText] = useState('');
  const [commentSaving, setCommentSaving] = useState(false);
  const [commentError, setCommentError] = useState('');
  const [commentNotice, setCommentNotice] = useState('');

  useEffect(() => {
    if (user) {
      setReg(prev => ({ ...prev, name: prev.name || user.name || '', email: prev.email || user.email || '' }));
      setCommentName(prev => prev || user.name || '');
    }
  }, [user]);

  const loadComments = () => {
    if (!e?.id) return;
    setCommentsLoading(true);
    setCommentsError('');
    api.get<{ comments: EventComment[] }>(`/events/${e.id}/comments`)
      .then(res => setComments(res.comments || []))
      .catch((caught: any) => setCommentsError(caught.message || 'Unable to load comments.'))
      .finally(() => setCommentsLoading(false));
  };

  useEffect(() => { loadComments(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [e?.id]);

  const submitRegistration = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!e) return;
    setRegError('');
    setRegSuccess('');
    if (reg.name.trim().length < 2) { setRegError('Enter your full name.'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reg.email.trim())) { setRegError('Enter a valid email address.'); return; }
    if (!reg.consent) { setRegError('Please consent to the ministry contacting you about this event.'); return; }
    setRegSaving(true);
    try {
      const result = await api.post<{ message?: string }>(`/events/${encodeURIComponent(e.slug || String(e.id))}/registrations`, {
        name: reg.name.trim(), email: reg.email.trim(), phone: reg.phone.trim(), country: reg.country.trim(), notes: reg.notes.trim(), consent: reg.consent,
      });
      setRegSuccess(result?.message || 'Your registration has been received.');
      setReg(prev => ({ ...prev, phone: '', country: '', notes: '', consent: false }));
    } catch (caught: any) {
      setRegError(caught.message || 'Unable to complete your registration right now. Please try again.');
    } finally {
      setRegSaving(false);
    }
  };

  const submitComment = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!e) return;
    setCommentError('');
    setCommentNotice('');
    if (commentName.trim().length < 2) { setCommentError('Enter your name (2 characters or more).'); return; }
    if (commentText.trim() === '') { setCommentError('Write a comment before posting.'); return; }
    setCommentSaving(true);
    try {
      const result = await api.post<{ message?: string }>(`/events/${e.id}/comments`, { name: commentName.trim(), comment: commentText.trim() });
      setCommentNotice(result?.message || 'Comment posted.');
      setCommentText('');
      loadComments();
    } catch (caught: any) {
      setCommentError(caught.message || 'Unable to post your comment right now.');
    } finally {
      setCommentSaving(false);
    }
  };

  if (loading && !e) {
    return <div className="min-h-[60vh] flex items-center justify-center bg-pearl"><p className="text-midnight/60">Loading event details…</p></div>;
  }
  if (error || !e) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-pearl">
        <div className="text-center px-4 max-w-lg">
          <h1 className="font-display text-4xl text-midnight mb-3">Event Unavailable</h1>
          <p className="text-midnight/65 mb-6">{error || 'This event could not be found or is not currently published.'}</p>
          <Link to="/events" className="btn-gold">Back to Events</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <PageHero kicker="Event" title={e.title} subtitle={e.description} />
      <section className="py-20 bg-pearl">
        <div className="container-shell grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-8">
            <Reveal><MediaPlaceholder label={`${e.title} banner`} aspect="aspect-[16/9]" src={e.banner_url} className="rounded-sm" /></Reveal>
            <Reveal><div className="bg-white border border-gold/10 p-8 rounded-sm shadow-card"><h2 className="font-display text-3xl text-midnight mb-4">About This Event</h2><div className="gold-rule mb-6" /><p className="text-midnight/75 leading-relaxed whitespace-pre-line">{e.description || 'More details for this event will be shared soon.'}</p></div></Reveal>

            <Reveal>
              <div className="bg-white border border-gold/10 p-8 rounded-sm shadow-card">
                <div className="flex items-center gap-3 mb-5"><MessageSquare className="text-gold" size={22} /><h2 className="font-display text-2xl text-midnight">Questions & Comments</h2></div>
                {commentsError && <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-start gap-2"><AlertCircle size={16} className="mt-0.5 shrink-0" /><span>{commentsError}</span></div>}
                {commentsLoading && comments.length === 0 ? <p className="text-sm text-midnight/55">Loading comments…</p> : comments.length === 0 ? <p className="text-sm text-midnight/55 mb-5">No comments yet. Be the first to share a question or word of encouragement.</p> : (
                  <ul className="space-y-4 mb-6">
                    {comments.map(c => (
                      <li key={c.id} className="border-b border-midnight/5 pb-4 last:border-0 last:pb-0">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <span className="font-semibold text-midnight text-sm">{c.name}</span>
                          <span className="text-xs text-midnight/45">{formatDate(c.created_at)}</span>
                        </div>
                        <p className="text-midnight/75 text-sm leading-relaxed whitespace-pre-line">{c.comment}</p>
                      </li>
                    ))}
                  </ul>
                )}
                <form onSubmit={submitComment} className="space-y-3 border-t border-midnight/10 pt-5">
                  {commentNotice && <div role="status" className="p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm flex items-start gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0" /><span>{commentNotice}</span></div>}
                  {commentError && <div role="alert" className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{commentError}</div>}
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="event-comment-name" className="label-premium">Your Name</label>
                      <input id="event-comment-name" className="input-premium" value={commentName} onChange={ev => setCommentName(ev.target.value)} maxLength={120} required />
                    </div>
                    <div>
                      <label htmlFor="event-comment-text" className="label-premium">Comment or Question</label>
                      <textarea id="event-comment-text" className="input-premium min-h-[80px]" value={commentText} onChange={ev => setCommentText(ev.target.value)} maxLength={2000} required />
                    </div>
                  </div>
                  <button type="submit" disabled={commentSaving} className="btn-gold !py-2.5 !min-h-0 text-sm disabled:opacity-60 inline-flex items-center gap-2"><Send size={15} /> {commentSaving ? 'Posting…' : 'Post Comment'}</button>
                </form>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5 space-y-8">
            <Reveal delay={0.1}><div className="bg-midnight text-ivory p-8 rounded-sm">
              <h3 className="font-display text-2xl mb-5">Event Details</h3>
              <div className="space-y-4 text-sm">
                <div className="flex gap-3"><Calendar size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Date</p><p>{formatDate(e.start_date)}{e.end_date ? ` - ${formatDate(e.end_date)}` : ''}</p></div></div>
                {(e.start_time || e.end_time) && <div className="flex gap-3"><Clock size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Time</p><p>{e.start_time || ''}{e.end_time ? ` - ${e.end_time}` : ''}</p></div></div>}
                <div className="flex gap-3"><MapPin size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Location</p><p>{e.location || 'To be announced'}</p></div></div>
                {e.is_paid && <div className="flex gap-3"><Users size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Registration Fee</p><p>{e.currency || 'UGX'} {Number(e.price || 0).toLocaleString()}</p></div></div>}
                {!!e.capacity && <div className="flex gap-3"><Users size={16} className="text-gold mt-0.5" /><div><p className="text-ivory/50 uppercase tracking-wider text-[11px]">Capacity</p><p>{e.capacity} participants</p></div></div>}
              </div>
              <div className="mt-8 flex flex-col gap-3">
                {e.registration_enabled ? <a href="#event-registration" className="btn-gold justify-center">Register for This Event</a> : <Link to="/contact" className="btn-gold justify-center">Inquire About This Event</Link>}
                <Link to="/events" className="btn-outline-light justify-center">All Events <ArrowRight size={15} /></Link>
              </div>
            </div></Reveal>

            <Reveal delay={0.15}>
              <div id="event-registration" className="bg-white border border-gold/10 p-8 rounded-sm shadow-card scroll-mt-24">
                <h3 className="font-display text-2xl text-midnight mb-2">Event Registration</h3>
                {e.registration_enabled ? (
                  <>
                    <p className="text-midnight/60 text-sm mb-5">Complete the form below to register. {e.is_paid ? 'The ministry team will follow up with payment instructions after registration.' : 'The ministry team will contact you with any updates.'}</p>
                    {regSuccess && <div role="status" className="mb-4 p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm flex items-start gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0" /><span>{regSuccess}</span></div>}
                    {regError && <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{regError}</div>}
                    <form onSubmit={submitRegistration} className="space-y-4" noValidate>
                      <div><label htmlFor="reg-name" className="label-premium">Full Name *</label><input id="reg-name" className="input-premium" value={reg.name} onChange={ev => setReg(prev => ({ ...prev, name: ev.target.value }))} maxLength={180} required /></div>
                      <div><label htmlFor="reg-email" className="label-premium">Email Address *</label><input id="reg-email" type="email" className="input-premium" value={reg.email} onChange={ev => setReg(prev => ({ ...prev, email: ev.target.value }))} maxLength={180} required /></div>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div><label htmlFor="reg-phone" className="label-premium">Phone</label><input id="reg-phone" className="input-premium" value={reg.phone} onChange={ev => setReg(prev => ({ ...prev, phone: ev.target.value }))} maxLength={60} /></div>
                        <div><label htmlFor="reg-country" className="label-premium">Country</label><input id="reg-country" className="input-premium" value={reg.country} onChange={ev => setReg(prev => ({ ...prev, country: ev.target.value }))} maxLength={120} /></div>
                      </div>
                      <div><label htmlFor="reg-notes" className="label-premium">Notes (optional)</label><textarea id="reg-notes" className="input-premium min-h-[80px]" value={reg.notes} onChange={ev => setReg(prev => ({ ...prev, notes: ev.target.value }))} maxLength={2000} placeholder="Any accessibility needs, questions, or dietary requirements" /></div>
                      <label className="flex items-start gap-2 text-sm text-midnight/75"><input type="checkbox" className="accent-[#C9A34E] w-4 h-4 mt-0.5" checked={reg.consent} onChange={ev => setReg(prev => ({ ...prev, consent: ev.target.checked }))} /><span>I consent to the ministry team contacting me about this event.</span></label>
                      <button type="submit" disabled={regSaving} className="btn-gold w-full justify-center disabled:opacity-60">{regSaving ? 'Submitting registration…' : 'Submit Registration'}</button>
                    </form>
                  </>
                ) : (
                  <div>
                    <p className="text-midnight/65 text-sm mb-5">Online registration is not open for this event yet. Please contact the ministry team for registration or more information.</p>
                    <Link to="/contact" className="btn-outline-gold w-full justify-center">Contact the Ministry</Link>
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
