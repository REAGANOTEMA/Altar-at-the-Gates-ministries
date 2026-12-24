import { useState } from 'react';
import PageHero from '@/components/common/PageHero';
import { Reveal } from '@/components/common/Reveal';
import { Heart, Shield, CheckCircle, Phone, Mail } from 'lucide-react';
import { api } from '@/services/api';

const countryOptions = [
  'Afghanistan','Albania','Algeria','Andorra','Angola','Antigua and Barbuda','Argentina','Armenia','Australia','Austria','Azerbaijan',
  'Bahamas','Bahrain','Bangladesh','Barbados','Belarus','Belgium','Belize','Benin','Bhutan','Bolivia','Bosnia and Herzegovina','Botswana','Brazil','Brunei','Bulgaria','Burkina Faso','Burundi',
  'Cabo Verde','Cambodia','Cameroon','Canada','Central African Republic','Chad','Chile','China','Colombia','Comoros','Congo (DRC)','Congo (Republic)','Costa Rica','Croatia','Cuba','Cyprus','Czechia',
  'Denmark','Djibouti','Dominica','Dominican Republic',
  'Ecuador','Egypt','El Salvador','Equatorial Guinea','Eritrea','Estonia','Eswatini','Ethiopia',
  'Fiji','Finland','France',
  'Gabon','Gambia','Georgia','Germany','Ghana','Greece','Grenada','Guatemala','Guinea','Guinea-Bissau','Guyana',
  'Haiti','Honduras','Hungary',
  'Iceland','India','Indonesia','Iran','Iraq','Ireland','Israel','Italy','Ivory Coast',
  'Jamaica','Japan','Jordan',
  'Kazakhstan','Kenya','Kiribati','Kuwait','Kyrgyzstan',
  'Laos','Latvia','Lebanon','Lesotho','Liberia','Libya','Liechtenstein','Lithuania','Luxembourg',
  'Madagascar','Malawi','Malaysia','Maldives','Mali','Malta','Marshall Islands','Mauritania','Mauritius','Mexico','Micronesia','Moldova','Monaco','Mongolia','Montenegro','Morocco','Mozambique','Myanmar',
  'Namibia','Nauru','Nepal','Netherlands','New Zealand','Nicaragua','Niger','Nigeria','North Korea','North Macedonia','Norway',
  'Oman',
  'Pakistan','Palau','Palestine','Panama','Papua New Guinea','Paraguay','Peru','Philippines','Poland','Portugal',
  'Qatar',
  'Romania','Russia','Rwanda',
  'Saint Kitts and Nevis','Saint Lucia','Saint Vincent and the Grenadines','Samoa','San Marino','São Tomé and Príncipe','Saudi Arabia','Senegal','Serbia','Seychelles','Sierra Leone','Singapore','Slovakia','Slovenia','Solomon Islands','Somalia','South Africa','South Korea','South Sudan','Spain','Sri Lanka','Sudan','Suriname','Sweden','Switzerland','Syria',
  'Taiwan','Tajikistan','Tanzania','Thailand','Timor-Leste','Togo','Tonga','Trinidad and Tobago','Tunisia','Türkiye','Turkmenistan','Tuvalu',
  'Uganda','Ukraine','United Arab Emirates','United Kingdom','United States','Uruguay','Uzbekistan',
  'Vanuatu','Vatican City','Venezuela','Vietnam',
  'Yemen',
  'Zambia','Zimbabwe',
];

const currencyOptions = [
  'AED','ARS','AUD','BHD','BWP','CAD','CHF','CNY','CZK','DKK','EGP','EUR','GBP','GHS','HKD','HUF','INR','JPY','KES','KWD','MAD','MWK','MXN','MZN','NGN','NOK','NZD','OMR','PKR','PLN','QAR','RWF','SAR','SEK','SGD','TZS','UGX','USD','XAF','XOF','ZAR','ZMW','ZWL',
];

export default function GivePage({ success }: { success?: boolean }) {
  const [form, setForm] = useState({ donor_name:'', email:'', phone:'', country:'Uganda', amount:'', currency:'UGX', purpose:'General Ministry Donation', message:'', is_monthly:false, is_anonymous:false, consent:false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [reference, setReference] = useState('');
  const set = (k:string) => (e:any) => setForm(f=>({...f,[k]: e.target.type==='checkbox' ? e.target.checked : e.target.value}));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setNotice('');
    if (!form.consent) return setError('Please consent to the donation terms.');
    setLoading(true);
    try {
      const res = await api.post<{ok?:boolean; redirect_url?:string; message?:string; reference?:string}>('/donations/initiate', { ...form, amount: Number(form.amount) });
      if (res.redirect_url) { window.location.href = res.redirect_url; return; }
      setReference(res.reference || '');
      setNotice(res.message || 'Thank you. Your giving request was sent securely to the ministry finance/board team.');
    } catch (err:any) { setError(err.message || 'Online giving is currently unavailable. Please contact the ministry.'); }
    finally { setLoading(false); }
  };

  return (
    <>
      <PageHero image={`${import.meta.env.BASE_URL}imgs/altar-members-prayer-watchers.jpeg`} kicker="Giving" title="Your Seed Advances the Mandate" subtitle="Support altar restoration, missions, intercessory training, and global expansion." />
      <section className="py-20 sm:py-24 bg-pearl">
        <div className="container-shell grid lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7">
            <Reveal>
              <form onSubmit={submit} className="bg-white border border-gold/10 shadow-card p-8 sm:p-10 rounded-sm">
                {success && <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-800 rounded-sm flex gap-3"><CheckCircle className="flex-shrink-0 mt-0.5" size={18} /><div><p className="font-semibold">Payment received</p><p className="text-sm">Thank you for your giving. A confirmation will be issued after verification.</p></div></div>}
                {notice && <div className="mb-6 p-4 bg-amber-50 border border-amber-200 text-amber-900 text-sm rounded-sm"><p>{notice}</p>{reference && <p className="mt-2 font-mono font-semibold text-xs">Giving request reference: {reference}</p>}</div>}
                {error && <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-sm">{error}</div>}
                <p className="section-kicker mb-3">Give Securely</p>
                <h2 className="font-display text-3xl text-midnight mb-3">Donation Details</h2>
                <p className="text-sm text-midnight/65 mb-6">For donor protection, submit your giving request first. An authorized board or finance team member will contact you and verify official account details before any transfer. No public account information is displayed on this website.</p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div><label className="label-premium">Full Name</label><input className="input-premium" value={form.donor_name} onChange={set('donor_name')} required /></div>
                  <div><label className="label-premium">Email Address</label><input className="input-premium" type="email" value={form.email} onChange={set('email')} required /></div>
                  <div><label className="label-premium">Phone Number</label><input className="input-premium" value={form.phone} onChange={set('phone')} /></div>
                  <div><label className="label-premium">Country</label><select className="input-premium" value={form.country} onChange={set('country')}>{countryOptions.map(country => <option key={country}>{country}</option>)}</select></div>
                  <div><label className="label-premium">Amount</label><input className="input-premium" type="number" min="1" value={form.amount} onChange={set('amount')} required /></div>
                  <div><label className="label-premium">Currency</label><select className="input-premium" value={form.currency} onChange={set('currency')}>{currencyOptions.map(currency => <option key={currency}>{currency}</option>)}</select></div>
                </div>
                <div className="mt-4"><label className="label-premium">Donation Purpose</label>
                  <select className="input-premium" value={form.purpose} onChange={set('purpose')}>
                    {['General Ministry Donation','Tithe / Offering','Monthly Partnership','Mission Support','Conference Support','Altar Establishment','Intercessor Training','24/7 Prayer Watch Support','Youth Ministry',"Women's Prayer Movement",'International Gate Expansion'].map(p=><option key={p}>{p}</option>)}
                  </select>
                </div>
                <div className="mt-4"><label className="label-premium">Message (Optional)</label><textarea className="input-premium min-h-[110px]" value={form.message} onChange={set('message')} /></div>
                <div className="mt-5 space-y-3 text-sm text-midnight/75">
                  <label className="flex items-center gap-3"><input type="checkbox" className="accent-[#C9A34E]" checked={form.is_monthly} onChange={set('is_monthly')} /> I am interested in monthly partnership</label>
                  <label className="flex items-center gap-3"><input type="checkbox" className="accent-[#C9A34E]" checked={form.is_anonymous} onChange={set('is_anonymous')} /> Keep my giving private</label>
                  <label className="flex items-start gap-3"><input type="checkbox" className="accent-[#C9A34E] mt-1" checked={form.consent} onChange={set('consent')} /> I consent to be contacted by the ministry regarding this giving/partnership request.</label>
                </div>
                <button disabled={loading} className="btn-gold w-full justify-center mt-7 disabled:opacity-60"><Heart size={16} /> {loading ? 'Processing...' : 'Submit Giving Intent'}</button>
                <p className="text-xs text-midnight/50 mt-4 flex items-center gap-2"><Shield size={13} /> Account details are shared privately only after ministry verification. Do not send money to unverified social accounts or impersonators.</p>
              </form>
            </Reveal>
          </div>
          <div className="lg:col-span-5 space-y-6">
            <Reveal delay={0.1}>
              <div className="bg-midnight text-ivory p-8 rounded-sm">
                <p className="section-kicker mb-3">Give / Partner Assistance</p>
                <h3 className="font-display text-2xl mb-5">Contact the Ministry</h3>
                <div className="space-y-4 text-sm text-ivory/75">
                  <div><p className="text-gold font-semibold mb-1">Phone / WhatsApp</p><p>+256 787 427 243</p><p>+256 752 205 423</p></div>
                  <div className="border-t border-white/10 pt-4"><p className="text-gold font-semibold mb-1">Email</p><p>info@altaratthegatesministries.org</p></div>
                  <div className="flex gap-3 pt-2"><a href="tel:+256787427243" className="btn-gold !py-2 !px-4 text-sm"><Phone size={14}/>Call</a><a href="mailto:info@altaratthegatesministries.org" className="btn-outline-light !py-2 !px-4 text-sm"><Mail size={14}/>Email</a></div>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="bg-white border border-gold/10 p-8 rounded-sm shadow-card">
                <h3 className="font-display text-2xl text-midnight mb-4">Your Giving Supports</h3>
                <ul className="space-y-3 text-midnight/72 text-sm">
                  {['Territorial prayer missions','Altar establishment at gates','24/7 prayer watch (day & night shifts)','Intercessory training and discipleship','National and international conferences','Youth and women prayer movements','Media and ministry outreach'].map(x=><li key={x} className="flex gap-3"><span className="w-1.5 h-1.5 bg-gold rounded-full mt-1.5" />{x}</li>)}
                </ul>
              </div>
              <div className="bg-ivory border border-gold/15 p-8 rounded-sm shadow-card">
                <p className="section-kicker mb-3">Tithes & Offerings</p>
                <h3 className="font-display text-2xl text-midnight mb-3">Honour the LORD with Your Substance</h3>
                <p className="text-midnight/72 text-sm leading-relaxed mb-4">Tithing is a biblical act of worship, trust, and covenant honour. We give willingly and prayerfullynot under pressureacknowledging God as our Source.</p>
                <div className="space-y-3 text-sm">
                  <div className="bg-white p-4 border-l-4 border-gold"><p className="italic text-midnight/80">"Bring ye all the tithes into the storehouse... and prove me now herewith, saith the LORD of hosts..."</p><p className="text-gold-dark font-medium mt-2"> Malachi 3:10</p></div>
                  <div className="bg-white p-4 border-l-4 border-gold/60"><p className="italic text-midnight/80">"Honour the LORD with thy substance, and with the firstfruits of all thine increase."</p><p className="text-gold-dark font-medium mt-2"> Proverbs 3:9-10</p></div>
                </div>
                <p className="text-midnight/65 text-sm leading-relaxed mt-4">At Altar at the Gates Ministries, we <span className="font-semibold text-midnight">pray over every tithe, offering, and seed</span>, asking God to bless the giver, protect their household, and use every gift for kingdom impact.</p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
