export default function AdminSettingsPage() {
  return (
    <div>
      <div className="mb-8"><p className="section-kicker mb-2">System</p><h2 className="font-display text-3xl text-midnight">Settings</h2><p className="text-midnight/65 mt-2">Configure site, Pesapal, notifications, and security settings.</p></div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border border-gold/10 shadow-card rounded-sm p-6">
          <h3 className="font-display text-xl text-midnight mb-3">Pesapal Configuration</h3>
          <p className="text-sm text-midnight/70 mb-4">Set these in <code>.env</code> (never in frontend): <code>PESAPAL_ENV</code>, <code>PESAPAL_CONSUMER_KEY</code>, <code>PESAPAL_CONSUMER_SECRET</code>, <code>PESAPAL_IPN_ID</code>, <code>PESAPAL_CALLBACK_URL</code>.</p>
          <div className="text-sm text-midnight/70 space-y-2">
            <p><span className="font-medium text-midnight">Sandbox base:</span> https://cybqa.pesapal.com/pesapalv3</p>
            <p><span className="font-medium text-midnight">Live base:</span> https://pay.pesapal.com/v3</p>
            <p><span className="font-medium text-midnight">Callback:</span> /backend/api/index.php/donations/callback</p>
            <p><span className="font-medium text-midnight">IPN:</span> /backend/api/index.php/donations/ipn</p>
          </div>
        </div>
        <div className="bg-white border border-gold/10 shadow-card rounded-sm p-6">
          <h3 className="font-display text-xl text-midnight mb-3">Deployment Checklist</h3>
          <ul className="space-y-2 text-sm text-midnight/75">
            {['Copy .env.example to .env and set secrets','Import database/installation.sql then database/seeds/seed.sql','Create first Super Admin user (see docs/installation.md)','Run frontend build and deploy dist','Point web server to frontend dist + backend/api','Enable HTTPS and update APP_URL/FRONTEND_URL','Configure Pesapal sandbox then live credentials','Configure SMTP for email notifications'].map(i=><li key={i} className="flex gap-3"><span className="w-1.5 h-1.5 bg-gold rounded-full mt-2" />{i}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}
