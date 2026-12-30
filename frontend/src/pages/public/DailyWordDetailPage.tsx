import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import PageHero from '@/components/common/PageHero';
import { Reveal } from '@/components/common/Reveal';
import { useApi } from '@/hooks/useApi';
import { api } from '@/services/api';
import { formatDate } from '@/utilities/format';
import type { DailyWord } from '@/types';
import { Heart, Send, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

type Comment = { id:number; name:string; comment:string; created_at:string };
type Reaction = { reaction_type:string; count:number };

const quickEmojis = ['🙏','❤️','🔥','🙌','🕊️','✨','😀','💯'];

export default function DailyWordDetailPage() {
  const { id } = useParams();
  const { data, loading, error, reload } = useApi<DailyWord | null>(`/daily-words/${id}`, null);
  const w = data;
  const { user } = useAuth();
  const sessionKey = useMemo(()=> localStorage.getItem('altar_session') || (()=>{const v='s'+Math.random().toString(36).slice(2); localStorage.setItem('altar_session',v); return v;})(),[]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [reactions, setReactions] = useState<Reaction[]>([]);
  const [total, setTotal] = useState(0);
  const [comment, setComment] = useState('');
  const [name, setName] = useState('');
  const [commentMsg, setCommentMsg] = useState('');
  const [commentErr, setCommentErr] = useState('');
  const [commentSaving, setCommentSaving] = useState(false);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [extraErr, setExtraErr] = useState('');
  const [reactionErr, setReactionErr] = useState('');
  const [emoji, setEmoji] = useState('🙏');
  const [readMarked, setReadMarked] = useState(false);
  const [readSaving, setReadSaving] = useState(false);
  const [readErr, setReadErr] = useState('');

  const loadExtra = async () => {
    if (!id) return;
    setExtraErr('');
    setCommentsLoading(true);
    try {
      const j = await api.get<{ comments?: Comment[] }>(`/daily-words/${id}/comments`);
      setComments(j.comments || []);
    } catch (caught: any) {
      setExtraErr(caught.message || 'Unable to load comments.');
    } finally {
      setCommentsLoading(false);
    }
    try {
      const j = await api.get<{ reactions?: Reaction[]; total?: number }>(`/daily-words/${id}/reactions`);
      setReactions(j.reactions || []); setTotal(j.total || 0);
    } catch (caught: any) {
      setExtraErr(prev => prev || caught.message || 'Unable to load reactions.');
    }
  };
  useEffect(()=>{ loadExtra(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ },[id]);
  useEffect(()=>{ if (user?.name) setName(user.name); },[user]);

  const react = async (r:string) => {
    if (!id) return;
    setReactionErr('');
    if (!r.trim()) { setReactionErr('Enter a reaction first.'); return; }
    try { await api.post(`/daily-words/${id}/react`, { reaction:r.trim(), session_key: sessionKey }); loadExtra(); }
    catch (caught: any) { setReactionErr(caught.message || 'Unable to add your reaction right now.'); }
  };
  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommentErr(''); setCommentMsg('');
    if (!id) return;
    if ((name || user?.name || '').trim().length < 2) { setCommentErr('Enter your name (at least 2 characters).'); return; }
    if (!comment.trim()) { setCommentErr('Write a comment before posting.'); return; }
    setCommentSaving(true);
    try {
      const res = await api.post<{ message?: string }>(`/daily-words/${id}/comments`, { comment: comment.trim(), name: (name || user?.name || '').trim(), session_key: sessionKey });
      setComment(''); setCommentMsg(res?.message || 'Comment posted.'); loadExtra();
    } catch (err:any) { setCommentErr(err.message || 'Could not post comment.'); }
    finally { setCommentSaving(false); }
  };
  const markRead = async () => {
    if (!id) return;
    setReadErr('');
    setReadSaving(true);
    try { await api.post(`/daily-words/${id}/read`, { session_key: sessionKey }); localStorage.setItem('altar_dw_read_at', String(Date.now())); setReadMarked(true); }
    catch (caught: any) { setReadErr(caught.message || 'Unable to mark as read right now.'); }
    finally { setReadSaving(false); }
  };

  return (
    <>
      <PageHero kicker="Daily Word" title={w?.title || 'Daily Word'} subtitle={w?.scripture_reference || 'Scripture, devotion, and prayer for today.'} compact />
      <section className="py-20 bg-pearl">
        <div className="container-shell max-w-4xl">
          <Reveal>
            <article className="bg-white border border-gold/10 shadow-card p-8 sm:p-12 rounded-sm">
              {loading && !w ? (
                <p className="text-center text-midnight/60 py-10">Loading devotional…</p>
              ) : w ? (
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
                      {quickEmojis.map(e => <button key={e} type="button" onClick={()=>react(e)} className="text-xl hover:scale-110 transition" aria-label={`React ${e}`}>{e}</button>)}
                      <input value={emoji} onChange={e=>setEmoji(e.target.value)} className="input-premium !w-24 !py-2 !text-sm" placeholder="Emoji" aria-label="Custom reaction" maxLength={16} />
                      <button type="button" onClick={()=>react(emoji)} className="btn-outline-gold !py-2 !px-3 text-sm"><Heart size={14}/> Add</button>
                      <span className="text-sm text-midnight/55 ml-auto">{total} reactions</span>
                    </div>
                    {reactionErr && <p role="alert" className="text-sm text-red-700 mb-3">{reactionErr}</p>}
                    {reactions.length>0 && <div className="flex flex-wrap gap-2 mb-4">{reactions.map(r=> <button key={r.reaction_type} type="button" onClick={()=>react(r.reaction_type)} className="px-3 py-1.5 rounded-full bg-ivory border border-gold/15 text-sm">{r.reaction_type} {r.count}</button>)}</div>}
                    <button type="button" onClick={markRead} disabled={readSaving} className="btn-gold !py-2.5 disabled:opacity-60"><CheckCircle2 size={16}/> {readSaving ? 'Saving…' : readMarked ? 'Marked as Read' : 'Mark as Read (stop 3-hour reminder)'}</button>
                    {readErr && <p role="alert" className="text-sm text-red-700 mt-2">{readErr}</p>}
                  </div>

                  <div className="mt-10 border-t border-midnight/10 pt-8">
                    <h3 className="font-display text-2xl text-midnight mb-4">Comments</h3>
                    <form onSubmit={submitComment} className="space-y-3 mb-6" noValidate>
                      {!user && <input value={name} onChange={e=>setName(e.target.value)} className="input-premium" placeholder="Your name (required)" maxLength={120} aria-label="Your name" />}
                      <textarea value={comment} onChange={e=>setComment(e.target.value)} className="input-premium min-h-[110px]" placeholder="Write a comment..." maxLength={2000} required aria-label="Comment" />
                      {commentMsg && <div role="status" className="p-3 bg-green-50 border border-green-200 text-green-800 text-sm rounded-sm">{commentMsg}</div>}
                      {commentErr && <div role="alert" className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{commentErr}</div>}
                      <div className="flex items-center gap-3"><button className="btn-gold disabled:opacity-60" type="submit" disabled={commentSaving}><Send size={15}/> {commentSaving ? 'Posting…' : 'Post Comment'}</button></div>
                    </form>
                    {extraErr && (
                      <div role="alert" className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm flex items-center justify-between gap-3"><span className="flex items-center gap-2"><AlertCircle size={15} />{extraErr}</span><button type="button" onClick={loadExtra} className="text-sm font-semibold underline inline-flex items-center gap-1"><RefreshCw size={13} /> Retry</button></div>
                    )}
                    <div className="space-y-4">
                      {commentsLoading && comments.length === 0 ? <p className="text-sm text-midnight/55">Loading comments…</p> : comments.map(c => (
                        <div key={c.id} className="bg-ivory/60 border border-gold/10 p-4 rounded-sm">
                          <div className="flex items-center justify-between gap-3 mb-1"><p className="font-medium text-midnight text-sm">{c.name || 'Member'}</p><p className="text-xs text-midnight/45">{formatDate(c.created_at)}</p></div>
                          <p className="text-midnight/75 text-sm leading-relaxed whitespace-pre-line">{c.comment}</p>
                        </div>
                      ))}
                      {!commentsLoading && comments.length===0 && !extraErr && <p className="text-sm text-midnight/55">No comments yet. Be the first to share.</p>}
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-10">
                  <AlertCircle className="mx-auto text-gold/50 mb-4" size={36} />
                  <h2 className="font-display text-2xl text-midnight mb-2">{error ? 'Unable to Load Devotional' : 'Devotional Not Found'}</h2>
                  <p className="text-midnight/65 mb-6">{error || 'This devotional may not be published yet.'}</p>
                  <div className="flex flex-wrap gap-3 justify-center">
                    {error && <button type="button" onClick={reload} className="btn-outline-gold inline-flex items-center gap-2"><RefreshCw size={15} /> Retry</button>}
                    <Link to="/daily-word" className="btn-gold">Back to Daily Words</Link>
                  </div>
                </div>
              )}
            </article>
          </Reveal>
        </div>
      </section>
    </>
  );
}
