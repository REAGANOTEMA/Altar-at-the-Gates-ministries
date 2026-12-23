import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import { Reveal } from '@/components/common/Reveal';
import { useApi } from '@/hooks/useApi';
import { api, API_BASE } from '@/services/api';
import { formatDate } from '@/utilities/format';
import type { DailyWord } from '@/types';
import { Heart, Send, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

type Comment = { id:number; name:string; comment:string; created_at:string };
type Reaction = { reaction_type:string; count:number };

const quickEmojis = ['🙏','❤️','🔥','🙌','🕊️','✨','😀','💯'];

export default function DailyWordDetailPage() {
  const { id } = useParams();
  const { data } = useApi<DailyWord | null>(`/daily-words/${id}`, null);
  const w = data;
  const { user } = useAuth();
  const sessionKey = useMemo(()=> localStorage.getItem('altar_session') || (()=>{const v='s'+Math.random().toString(36).slice(2); localStorage.setItem('altar_session',v); return v;})(),[]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [reactions, setReactions] = useState<Reaction[]>([]);
  const [total, setTotal] = useState(0);
  const [comment, setComment] = useState('');
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const [emoji, setEmoji] = useState('🙏');
  const [readMarked, setReadMarked] = useState(false);

  const loadExtra = async () => {
    if (!id) return;
    try { const r = await fetch(`${API_BASE}/daily-words/${id}/comments`); const j = await r.json(); setComments(j.comments || []); } catch {}
    try { const r = await fetch(`${API_BASE}/daily-words/${id}/reactions`); const j = await r.json(); setReactions(j.reactions || []); setTotal(j.total || 0); } catch {}
  };
  useEffect(()=>{ loadExtra(); },[id]);
  useEffect(()=>{ if (user?.name) setName(user.name); },[user]);

  const react = async (r:string) => {
    if (!id) return;
    try { await api.post(`/daily-words/${id}/react`, { reaction:r, session_key: sessionKey }); loadExtra(); } catch {}
  };
  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault(); if (!id || !comment.trim()) return;
    try {
      await api.post(`/daily-words/${id}/comments`, { comment, name: name || user?.name || 'Guest', session_key: sessionKey });
      setComment(''); setMsg('Comment posted.'); loadExtra();
    } catch (err:any) { setMsg(err.message || 'Could not post comment.'); }
  };
  const markRead = async () => {
    if (!id) return;
    try { await api.post(`/daily-words/${id}/read`, { session_key: sessionKey }); localStorage.setItem('altar_dw_read_at', String(Date.now())); setReadMarked(true); } catch {}
  };

  return (
    <>
      <PageHero kicker="Daily Word" title={w?.title || 'Daily Word'} subtitle={w?.scripture_reference || 'Scripture, devotion, and prayer for today.'} compact />
      <section className="py-20 bg-pearl">
        <div className="container-shell max-w-4xl">
          <Reveal>
            <article className="bg-white border border-gold/10 shadow-card p-8 sm:p-12 rounded-sm">
              {w ? (
                <>
                  <p className="text-gold-dark font-semibold mb-5">{w.scripture_reference}</p>
                  <blockquote className="font-display text-2xl sm:text-3xl text-midnight/90 italic leading-relaxed mb-8">"{w.scripture_text}"</blockquote>
                  <div className="gold-rule mb-8" />
                  <div className="text-midnight/75 leading-relaxed whitespace-pre-line text-lg">{w.content}</div>
                  {w.prayer_points && <div className="mt-8 bg-ivory p-6 border-l-4 border-gold"><h3 className="font-display text-xl text-midnight mb-2">Prayer Points</h3><p className="text-midnight/75 whitespace-pre-line">{w.prayer_points}</p></div>}
                  <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-midnight/55 border-t border-midnight/10 pt-6 mt-10">
                    <span>By {w.author}</span><span>{formatDate(w.published_at)}</span>
                  </div>

                  <div className="mt-8 border-t border-midnight/10 pt-6">
                    <div className="flex flex-wrap items-center gap-3 mb-4">
                      <span className="font-medium text-midnight">React:</span>
                      {quickEmojis.map(e => <button key={e} onClick={()=>react(e)} className="text-xl hover:scale-110 transition" aria-label={`React ${e}`}>{e}</button>)}
                      <input value={emoji} onChange={e=>setEmoji(e.target.value)} className="input-premium !w-24 !py-2 !text-sm" placeholder="Emoji" />
                      <button onClick={()=>react(emoji)} className="btn-outline-gold !py-2 !px-3 text-sm"><Heart size={14}/> Add</button>
                      <span className="text-sm text-midnight/55 ml-auto">{total} reactions</span>
                    </div>
                    {reactions.length>0 && <div className="flex flex-wrap gap-2 mb-4">{reactions.map(r=> <button key={r.reaction_type} onClick={()=>react(r.reaction_type)} className="px-3 py-1.5 rounded-full bg-ivory border border-gold/15 text-sm">{r.reaction_type} {r.count}</button>)}</div>}
                    <button onClick={markRead} className="btn-gold !py-2.5"><CheckCircle2 size={16}/> {readMarked ? 'Marked as Read' : 'Mark as Read (stop 3-hour reminder)'}</button>
                  </div>

                  <div className="mt-10 border-t border-midnight/10 pt-8">
                    <h3 className="font-display text-2xl text-midnight mb-4">Comments</h3>
                    <form onSubmit={submitComment} className="space-y-3 mb-6">
                      {!user && <input value={name} onChange={e=>setName(e.target.value)} className="input-premium" placeholder="Your name (optional)" />}
                      <textarea value={comment} onChange={e=>setComment(e.target.value)} className="input-premium min-h-[110px]" placeholder="Write a comment..." required />
                      <div className="flex items-center gap-3"><button className="btn-gold" type="submit"><Send size={15}/> Post Comment</button>{msg && <span className="text-sm text-midnight/60">{msg}</span>}</div>
                    </form>
                    <div className="space-y-4">
                      {comments.map(c => (
                        <div key={c.id} className="bg-ivory/60 border border-gold/10 p-4 rounded-sm">
                          <div className="flex items-center justify-between gap-3 mb-1"><p className="font-medium text-midnight text-sm">{c.name || 'Member'}</p><p className="text-xs text-midnight/45">{formatDate(c.created_at)}</p></div>
                          <p className="text-midnight/75 text-sm leading-relaxed whitespace-pre-line">{c.comment}</p>
                        </div>
                      ))}
                      {comments.length===0 && <p className="text-sm text-midnight/55">No comments yet. Be the first to share.</p>}
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-10">
                  <p className="text-midnight/65 mb-6">This devotional will appear once published by ministry administrators.</p>
                  <Link to="/daily-word" className="btn-gold">Back to Daily Words</Link>
                </div>
              )}
            </article>
          </Reveal>
        </div>
      </section>
    </>
  );
}
