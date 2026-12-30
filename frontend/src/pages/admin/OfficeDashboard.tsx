import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/services/api';
import { formatDate, formatMoney } from '@/utilities/format';
import {
  Activity, AlertCircle, BadgeCheck, BookOpen, Bot, Building2, Calendar, CheckCircle2, Globe2, HandHeart,
  Heart, Landmark, LayoutGrid, Mail, Map, MessageSquare, RefreshCcw, Settings, ShieldCheck, TrendingUp, Users,
} from 'lucide-react';

type OfficeConfig = {
  key: string;
  title: string;
  subtitle: string;
  role: string;
  role_label: string;
  scope: 'all' | string[];
  accent: string;
  manages_all_departments: boolean;
  department_slugs: string[];
};
type Highlight = { key: string; label: string; value: number | string | null; format: 'number' | 'money'; currency?: string; hint?: string };
type OfficeModule = { key: string; label: string; description: string; path: string };
type TeamMember = { id: number; name: string; email: string; status: string; role: string; role_label: string; last_login_at?: string | null };
type Department = {
  id: number; name: string; slug: string; sort_order: number; is_active: boolean;
  module: { label: string; path: string; noun: string } | null;
  content_count: number | null; team: TeamMember[]; can_manage: boolean;
};
type ActivityEntry = { id: number; action: string; entity?: string | null; entity_id?: string | null; created_at?: string | null; user_name?: string | null };
type DonationRow = { id: number; donor_name?: string | null; amount?: number | string | null; currency?: string | null; status?: string | null; created_at?: string | null };
type MessageRow = { id: number; name?: string | null; subject?: string | null; status?: string | null; created_at?: string | null };
type PrayerRow = { id: number; name?: string | null; category?: string | null; status?: string | null; created_at?: string | null };
type OfficeResponse = {
  office: OfficeConfig;
  highlights: Highlight[];
  modules: OfficeModule[];
  departments: Department[];
  team: TeamMember[];
  recent_activity: ActivityEntry[];
  recent_donations: DonationRow[] | null;
  recent_messages: MessageRow[] | null;
  recent_prayers: PrayerRow[] | null;
};

const accents: Record<string, { header: string; chip: string; ring: string; button: string; icon: string }> = {
  gold: { header: 'bg-gradient-to-br from-[#12233F] via-[#173B63] to-[#0C1830] border-gold/40', chip: 'bg-gold/20 text-gold border-gold/30', ring: 'border-gold/30', button: 'bg-gold text-midnight hover:bg-[#d8b45f]', icon: 'bg-gold/15 text-gold' },
  midnight: { header: 'bg-gradient-to-br from-[#0E1B31] via-[#173B63] to-[#204B7A] border-gold/25', chip: 'bg-white/10 text-ivory border-white/20', ring: 'border-midnight/15', button: 'bg-gold text-midnight hover:bg-[#d8b45f]', icon: 'bg-midnight/10 text-midnight' },
  burgundy: { header: 'bg-gradient-to-br from-[#3B1420] via-[#6E1F2B] to-[#4A1622] border-gold/30', chip: 'bg-gold/20 text-gold border-gold/30', ring: 'border-[#6E1F2B]/20', button: 'bg-gold text-midnight hover:bg-[#d8b45f]', icon: 'bg-[#6E1F2B]/10 text-[#6E1F2B]' },
  emerald: { header: 'bg-gradient-to-br from-[#0B2E24] via-[#0F5132] to-[#0A3A28] border-gold/30', chip: 'bg-gold/20 text-gold border-gold/30', ring: 'border-[#0F5132]/20', button: 'bg-gold text-midnight hover:bg-[#d8b45f]', icon: 'bg-[#0F5132]/10 text-[#0F5132]' },
};

const moduleIcons: Record<string, any> = {
  website: Globe2, departments: Building2, events: Calendar, 'daily-words': BookOpen,
  donations: Heart, messages: MessageSquare, users: Users, settings: Settings, chatbot: Bot,
};
const highlightIcons: Record<string, any> = {
  users: Users, departments: Building2, donations_total: Heart, donations_completed: BadgeCheck,
  donations_pending: HandHeart, donations_count: Landmark, finance_team: Users, events: Calendar,
  daily_words: BookOpen, missions: Map, gates: Landmark, media: LayoutGrid, messages: Mail,
  prayer_requests: HandHeart, testimonies: ShieldCheck,
};

function actionLabel(action: string): string {
  return action.replace(/_/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase());
}

export default function OfficeDashboard() {
  const [data, setData] = useState<OfficeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try { setData(await api.get<OfficeResponse>('/admin/office')); }
    catch (caught: any) { setError(caught.message || 'Unable to load your office dashboard.'); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  if (loading && !data) {
    return (
      <div className="space-y-6">
        <div className="h-44 bg-midnight/10 animate-pulse rounded-sm" />
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">{[0, 1, 2, 3].map(i => <div key={i} className="h-28 bg-white border border-midnight/10 animate-pulse rounded-sm" />)}</div>
        <div className="h-64 bg-white border border-midnight/10 animate-pulse rounded-sm" />
      </div>
    );
  }
  if (error && !data) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 text-red-700 rounded-sm flex flex-col sm:flex-row sm:items-center gap-4">
        <AlertCircle size={18} /><span className="flex-1 text-sm">{error}</span>
        <button type="button" onClick={load} className="px-4 py-2 bg-white border border-red-200 text-sm font-semibold">Try again</button>
      </div>
    );
  }
  if (!data) return null;

  const { office, highlights, modules, departments, team, recent_activity, recent_donations, recent_messages, recent_prayers } = data;
  const theme = accents[office.accent] || accents.midnight;
  const canManageWebsite = modules.some(item => item.key === 'website');

  return (
    <div className="space-y-6">
      <section className={`relative overflow-hidden rounded-sm border ${theme.header} text-ivory p-6 sm:p-8 shadow-card`}>
        <div className="absolute -right-16 -top-20 h-64 w-64 rounded-full bg-gold/10 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] border rounded-sm ${theme.chip}`}><ShieldCheck size={12} /> {office.role_label}</span>
              <span className="px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] border border-white/15 text-ivory/70 rounded-sm">{office.scope === 'all' ? 'Ministry-wide oversight' : 'Department scope'}</span>
            </div>
            <p className="font-accent text-gold text-xs tracking-[0.28em] uppercase mb-1">Personal Office Dashboard</p>
            <h2 className="font-display text-3xl sm:text-4xl leading-tight">{office.title}</h2>
            <p className="text-ivory/70 mt-2 text-sm sm:text-base leading-relaxed">{office.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {canManageWebsite && <Link to="/admin/website" className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-sm transition ${theme.button}`}><Globe2 size={16} /> Manage Website</Link>}
            <Link to="/admin/departments" className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold border border-white/25 text-ivory hover:bg-white/10 rounded-sm"><Building2 size={16} /> Departments</Link>
            <button type="button" onClick={load} disabled={loading} className="p-2.5 border border-white/20 text-ivory hover:bg-white/10 rounded-sm" aria-label="Refresh dashboard"><RefreshCcw size={16} className={loading ? 'animate-spin' : ''} /></button>
          </div>
        </div>
      </section>

      {highlights.length > 0 && (
        <section aria-label="Office highlights" className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
          {highlights.map(item => {
            const Icon = highlightIcons[item.key] || TrendingUp;
            const value = item.value === null || typeof item.value === 'undefined'
              ? '—'
              : item.format === 'money' ? formatMoney(Number(item.value), item.currency || 'UGX') : Number(item.value).toLocaleString();
            return (
              <article key={item.key} className="bg-white border border-gold/10 shadow-card p-4 sm:p-5 rounded-sm">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-midnight/60 text-xs sm:text-sm font-medium">{item.label}</span>
                  <span className={`w-9 h-9 flex items-center justify-center rounded-sm ${theme.icon}`}><Icon size={17} /></span>
                </div>
                <div className="font-display text-2xl sm:text-[1.7rem] text-midnight leading-none">{value}</div>
                {item.hint && <p className="mt-2 text-xs text-midnight/45">{item.hint}</p>}
              </article>
            );
          })}
        </section>
      )}

      <div className="grid xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <section className="bg-white border border-gold/10 shadow-card rounded-sm p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3 mb-5">
              <div><p className="section-kicker mb-1">Your Modules</p><h3 className="font-display text-xl text-midnight">Office tools & website management</h3></div>
              <BadgeCheck size={20} className="text-gold-dark" />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {modules.map(item => {
                const Icon = moduleIcons[item.key] || Activity;
                return (
                  <Link key={item.key} to={item.path} className="group flex items-start gap-3 p-4 border border-midnight/10 hover:border-gold bg-ivory/30 hover:bg-ivory/70 rounded-sm transition">
                    <span className={`w-10 h-10 shrink-0 flex items-center justify-center rounded-sm ${theme.icon}`}><Icon size={19} /></span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-midnight group-hover:text-gold-dark">{item.label}</span>
                      <span className="block text-xs text-midnight/55 mt-0.5 leading-relaxed">{item.description}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="bg-white border border-gold/10 shadow-card rounded-sm p-5 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
              <div>
                <p className="section-kicker mb-1">Departments</p>
                <h3 className="font-display text-xl text-midnight">{office.scope === 'all' ? 'Ministry departments' : 'Your departments'}</h3>
                <p className="text-xs text-midnight/55 mt-1">{office.manages_all_departments ? 'You can manage every department, its team and its website module.' : 'You can manage the departments assigned to your office.'}</p>
              </div>
              <Link to="/admin/departments" className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold-dark hover:underline"><Building2 size={15} /> Manage departments</Link>
            </div>
            {departments.length === 0 ? <p className="text-sm text-midnight/55">No departments are within your office scope.</p> : (
              <div className="grid sm:grid-cols-2 gap-3">
                {departments.map(dept => (
                  <article key={dept.id} className={`p-4 border rounded-sm ${theme.ring} bg-ivory/30`}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-display text-lg text-midnight leading-tight">{dept.name}</h4>
                        <p className="text-xs text-midnight/50 mt-0.5">{dept.module ? `${dept.module.label} · ${dept.module.noun}` : 'Ministry department'}</p>
                      </div>
                      <span className={`px-2 py-0.5 text-[10px] uppercase tracking-wider rounded-sm ${dept.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}>{dept.is_active ? 'Active' : 'Inactive'}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-3 text-xs text-midnight/65">
                      <span className="inline-flex items-center gap-1"><LayoutGrid size={13} /> {dept.content_count === null ? '—' : dept.content_count} {dept.module?.noun || 'records'}</span>
                      <span className="inline-flex items-center gap-1"><Users size={13} /> {dept.team.length} team {dept.team.length === 1 ? 'member' : 'members'}</span>
                    </div>
                    {dept.team.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {dept.team.slice(0, 4).map((member, index) => (
                          <span key={`${member.id}-${index}`} className="px-2 py-0.5 bg-white border border-midnight/10 text-[11px] text-midnight/75 rounded-sm">{member.name}</span>
                        ))}
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-2 mt-4">
                      {dept.module && <Link to={dept.module.path} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-midnight text-ivory text-xs font-semibold hover:bg-[#173B63] rounded-sm"><Globe2 size={13} /> Open {dept.module.label}</Link>}
                      {dept.can_manage && <Link to="/admin/departments" className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-midnight/15 bg-white text-xs font-semibold text-midnight hover:border-gold rounded-sm"><Settings size={13} /> Manage department</Link>}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <section className="bg-white border border-gold/10 shadow-card rounded-sm p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="font-display text-xl text-midnight">Recent Activity</h3>
              <Activity size={18} className="text-gold-dark" />
            </div>
            {recent_activity.length === 0 ? <p className="text-sm text-midnight/55">No activity has been recorded yet.</p> : (
              <ul className="divide-y divide-midnight/5 max-h-[360px] overflow-y-auto pr-1">
                {recent_activity.map(entry => (
                  <li key={entry.id} className="py-2.5 flex items-start justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-medium text-midnight truncate">{actionLabel(entry.action)}</p>
                      <p className="text-xs text-midnight/50 truncate">{entry.user_name || 'System'}{entry.entity ? ` · ${entry.entity.replace(/_/g, ' ')}` : ''}</p>
                    </div>
                    <span className="shrink-0 text-[10px] text-midnight/40 whitespace-nowrap">{entry.created_at ? formatDate(entry.created_at) : ''}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {Array.isArray(recent_donations) && (
            <section className="bg-white border border-gold/10 shadow-card rounded-sm p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h3 className="font-display text-xl text-midnight">Recent Giving</h3>
                <Link to="/admin/donations" className="text-xs font-semibold text-gold-dark hover:underline">Open giving</Link>
              </div>
              {recent_donations.length === 0 ? <p className="text-sm text-midnight/55">No giving records yet.</p> : (
                <div className="divide-y divide-midnight/5">
                  {recent_donations.map(item => (
                    <div key={item.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                      <div className="min-w-0"><p className="font-medium text-midnight truncate">{item.donor_name || 'Anonymous donor'}</p><p className="text-xs text-midnight/50">{formatDate(item.created_at || undefined)}</p></div>
                      <div className="text-right shrink-0"><p className="font-semibold text-midnight">{formatMoney(Number(item.amount || 0), item.currency || 'UGX')}</p><p className="text-[11px] text-midnight/50 capitalize">{(item.status || '').replace(/_/g, ' ')}</p></div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {Array.isArray(recent_messages) && (
            <section className="bg-white border border-gold/10 shadow-card rounded-sm p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h3 className="font-display text-xl text-midnight">Recent Messages</h3>
                <Link to="/admin/messages" className="text-xs font-semibold text-gold-dark hover:underline">Open messages</Link>
              </div>
              {recent_messages.length === 0 ? <p className="text-sm text-midnight/55">No messages yet.</p> : (
                <div className="divide-y divide-midnight/5">
                  {recent_messages.map(item => (
                    <div key={item.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                      <div className="min-w-0"><p className="font-medium text-midnight truncate">{item.name || 'Visitor'}</p><p className="text-xs text-midnight/50 truncate">{item.subject || ''}</p></div>
                      <span className="shrink-0 px-2 py-0.5 bg-gold/10 text-gold-dark text-[11px] capitalize rounded-sm">{item.status || 'new'}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {Array.isArray(recent_prayers) && (
            <section className="bg-white border border-gold/10 shadow-card rounded-sm p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 mb-4">
                <h3 className="font-display text-xl text-midnight">Prayer Requests</h3>
                <HandHeart size={18} className="text-gold-dark" />
              </div>
              {recent_prayers.length === 0 ? <p className="text-sm text-midnight/55">No prayer requests yet.</p> : (
                <div className="divide-y divide-midnight/5">
                  {recent_prayers.map(item => (
                    <div key={item.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                      <div className="min-w-0"><p className="font-medium text-midnight truncate">{item.name || 'Anonymous'}</p><p className="text-xs text-midnight/50">{item.category || 'Prayer'}</p></div>
                      <span className="shrink-0 px-2 py-0.5 bg-gold/10 text-gold-dark text-[11px] capitalize rounded-sm">{item.status || 'new'}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          <section className="bg-white border border-gold/10 shadow-card rounded-sm p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="font-display text-xl text-midnight">Office Team</h3>
              <CheckCircle2 size={18} className="text-gold-dark" />
            </div>
            {team.length === 0 ? <p className="text-sm text-midnight/55">No team members are assigned to departments in your scope yet.</p> : (
              <ul className="divide-y divide-midnight/5">
                {team.map(member => (
                  <li key={member.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                    <div className="min-w-0"><p className="font-medium text-midnight truncate">{member.name}</p><p className="text-xs text-midnight/50 truncate">{member.role_label}</p></div>
                    <span className={`shrink-0 px-2 py-0.5 text-[10px] uppercase tracking-wider rounded-sm ${member.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'}`}>{member.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
