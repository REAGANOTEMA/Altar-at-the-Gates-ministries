import PageHero from '@/components/common/PageHero';
import { Reveal } from '@/components/common/Reveal';
export default function PrivacyPage() {
  return (<><PageHero kicker="Legal" title="Privacy Policy" subtitle="How Altar at the Gates Ministries handles personal information with care and responsibility." compact />
  <section className="py-20 bg-pearl"><div className="container-shell max-w-4xl"><Reveal><div className="bg-white border border-gold/10 shadow-card p-8 sm:p-10 rounded-sm prose prose-slate max-w-none">
    <p>Altar at the Gates Ministries Uganda respects your privacy. We collect information you voluntarily provide when you register, contact us, submit prayer requests, register for events, or make donations.</p>
    <h3>Information We Collect</h3><p>Name, email, phone number, country, messages, prayer requests, event registrations, and donation transaction details required for processing and receipting.</p>
    <h3>How We Use Information</h3><p>To respond to inquiries, manage memberships, process event registrations, verify donations, issue receipts, send ministry communications you consent to, and improve ministry services.</p>
    <h3>Ministry Assistant</h3><p>If you use the Ministry Assistant, your messages and conversation replies are stored in the ministry system database so the conversation can continue and authorized administrators can review support requests. When the OpenAI service is enabled, your message, limited recent chat history, and relevant verified ministry information are sent to OpenAI to generate a response. The ministry does not send your account password or the chatbot API credential to OpenAI. Do not enter passwords, payment credentials, or other sensitive information into chat.</p>
    <h3>Follow-up Enquiries</h3><p>If you submit a follow-up enquiry, the contact information and message you provide are stored for the ministry team to respond. The form requires your consent before sending.</p>
    <h3>Donations</h3><p>Payments are processed through Pesapal. We do not store full card or mobile money credentials on our servers. Transaction records are kept securely for accounting and verification.</p>
    <h3>Data Protection</h3><p>We use reasonable administrative and technical safeguards. Access to sensitive data is restricted to authorized personnel.</p>
    <h3>Contact</h3><p>For privacy requests, contact info@altaratthegatesministries.org.</p>
  </div></Reveal></div></section></>);
}

