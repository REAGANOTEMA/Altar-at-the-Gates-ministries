import { useState } from 'react';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';
import { api } from '@/services/api';

type Msg = { role: 'user'|'assistant'; text: string };
const quick = ['How can I contact the ministry?', 'What are the national gates?', 'How do I partner/give?', 'Show upcoming events', 'Who is the founder?'];

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState('');
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'assistant', text: 'Peace and welcome. I am Ministry Assistant, the ministry assistant. I can help with ministry information, events, Daily Word, gates, missions, prayer requests, partnership, and contact details.' }
  ]);

  const send = async (text: string) => {
    const msg = text.trim();
    if (!msg || loading) return;
    setMessages(m => [...m, { role: 'user', text: msg }]);
    setInput('');
    setLoading(true);
    try {
      const res = await api.post<{reply:string; session_key:string}>('/chatbot/message', { message: msg, session_key: session });
      setSession(res.session_key || session);
      setMessages(m => [...m, { role: 'assistant', text: res.reply || 'I am here to help. Please use the Contact page for personal assistance.' }]);
    } catch {
      setMessages(m => [...m, { role: 'assistant', text: 'I could not reach the ministry assistant right now. Please contact info@altaratthegatesministries.org or +256 787 427 243.' }]);
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed right-4 bottom-20 lg:bottom-6 z-[70]">
      {open && (
        <div className="mb-3 w-[min(92vw,380px)] rounded-2xl overflow-hidden shadow-premium border border-gold/20 bg-white">
          <div className="bg-midnight text-ivory px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gold/15 border border-gold/30 flex items-center justify-center text-gold"><Sparkles size={16} /></div>
              <div>
                <p className="font-display text-base leading-tight">Ministry Assistant</p>
                <p className="text-[11px] text-ivory/60">Ministry Assistant</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close chat" className="p-1 text-ivory/70 hover:text-gold"><X size={18} /></button>
          </div>
          <div className="h-80 overflow-y-auto p-4 space-y-3 bg-ivory/60">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role==='user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] px-3 py-2.5 rounded-2xl text-sm leading-relaxed ${m.role==='user' ? 'bg-midnight text-ivory rounded-br-md' : 'bg-white border border-gold/10 text-midnight/80 rounded-bl-md shadow-sm'}`}>{m.text}</div>
              </div>
            ))}
            {loading && <div className="text-xs text-midnight/45">Ministry Assistant is typing...</div>}
          </div>
          <div className="px-3 pt-2 pb-1 border-t border-gold/10 bg-white flex gap-2 overflow-x-auto">
            {quick.map(q => <button key={q} onClick={() => send(q)} className="flex-shrink-0 text-[11px] px-2.5 py-1.5 rounded-full bg-gold/10 text-midnight/75 hover:bg-gold/20">{q}</button>)}
          </div>
          <form className="p-3 border-t border-gold/10 bg-white flex gap-2" onSubmit={(e)=>{e.preventDefault(); send(input);}}>
            <input value={input} onChange={e=>setInput(e.target.value)} className="input-premium !py-2.5 !text-sm" placeholder="Ask about ministry, events, giving..." />
            <button type="submit" disabled={loading} className="btn-gold !px-4 !py-2.5 disabled:opacity-60" aria-label="Send"><Send size={16} /></button>
          </form>
        </div>
      )}
      <button onClick={() => setOpen(v=>!v)} className="ml-auto flex items-center gap-2 px-4 py-3 rounded-full bg-midnight text-gold border border-gold/30 shadow-premium hover:bg-burgundy transition" aria-label="Open ministry assistant">
        <MessageCircle size={18} /> <span className="font-medium text-sm hidden sm:inline">Ministry Assistant</span>
      </button>
    </div>
  );
}
