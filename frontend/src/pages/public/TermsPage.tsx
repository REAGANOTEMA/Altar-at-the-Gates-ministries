import PageHero from '@/components/common/PageHero';
import { Reveal } from '@/components/common/Reveal';
export default function TermsPage() {
  return (<><PageHero kicker="Legal" title="Terms and Conditions" subtitle="Guidelines for using the Altar at the Gates Ministries website and digital services." compact />
  <section className="py-20 bg-pearl"><div className="container-shell max-w-4xl"><Reveal><div className="bg-white border border-gold/10 shadow-card p-8 sm:p-10 rounded-sm space-y-4 text-midnight/75 leading-relaxed">
    <p>By using this website, you agree to use it lawfully and respectfully. Content is provided for ministry information, spiritual edification, event registration, partnership, and communication.</p>
    <p><strong className="text-midnight">Accounts:</strong> You are responsible for maintaining the confidentiality of your login credentials.</p>
    <p><strong className="text-midnight">Donations:</strong> Donations are voluntary and are used to support ministry activities. Payment processing is handled through Pesapal where configured. Receipts are issued after successful verification.</p>
    <p><strong className="text-midnight">Content:</strong> Ministry content may not be reproduced for commercial use without permission.</p>
    <p><strong className="text-midnight">Conduct:</strong> Users must not post abusive, defamatory, or unlawful content in comments, messages, or submissions.</p>
    <p><strong className="text-midnight">Contact:</strong> altaratthegatesministries@gmail.com</p>
  </div></Reveal></div></section></>);
}
