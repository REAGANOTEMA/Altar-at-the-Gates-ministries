import { useEffect, useState } from 'react';
import { Download, X, Share, Smartphone, MonitorDown } from 'lucide-react';

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }> };

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

function isAppleMobile() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export default function InstallAppPrompt() {
  const [installEvent, setInstallEvent] = useState<InstallPromptEvent | null>(null);
  const [show, setShow] = useState(false);
  const [help, setHelp] = useState(false);
  const [apple, setApple] = useState(false);

  useEffect(() => {
    if (isStandalone()) return;
    const dismissedUntil = Number(localStorage.getItem('altar-install-dismissed-until') || 0);
    if (dismissedUntil > Date.now()) return;

    const appleDevice = isAppleMobile();
    setApple(appleDevice);
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as InstallPromptEvent);
      setShow(true);
    };
    const onInstalled = () => {
      setShow(false);
      setInstallEvent(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);

    // iOS does not expose beforeinstallprompt; offer accurate manual instructions.
    if (appleDevice) {
      const timer = window.setTimeout(() => setShow(true), 4500);
      return () => {
        window.clearTimeout(timer);
        window.removeEventListener('beforeinstallprompt', onPrompt);
        window.removeEventListener('appinstalled', onInstalled);
      };
    }
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const dismiss = () => {
    setShow(false);
    localStorage.setItem('altar-install-dismissed-until', String(Date.now() + 10 * 24 * 60 * 60 * 1000));
  };

  const install = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === 'accepted') setShow(false);
    setInstallEvent(null);
  };

  if (!show) return null;
  return (
    <>
      <aside className="install-app-card" aria-label="Install Altar at the Gates app">
        <div className="install-app-mark"><img src={`${import.meta.env.BASE_URL}imgs/icon-192.png`} alt="" /></div>
        <div className="install-app-copy">
          <strong>Carry the altar with you</strong>
          <span>Install the ministry app on this device.</span>
        </div>
        {apple ? (
          <button className="install-app-action" onClick={() => setHelp(true)}><Share size={16} /> Install</button>
        ) : installEvent ? (
          <button className="install-app-action" onClick={install}><Download size={16} /> Install</button>
        ) : (
          <button className="install-app-action" onClick={() => setHelp(true)}><MonitorDown size={16} /> Help</button>
        )}
        <button className="install-app-close" aria-label="Dismiss install suggestion" onClick={dismiss}><X size={17} /></button>
      </aside>
      {help && (
        <div className="install-help-backdrop" role="presentation" onClick={() => setHelp(false)}>
          <section className="install-help-panel" role="dialog" aria-modal="true" aria-labelledby="install-help-title" onClick={e => e.stopPropagation()}>
            <button className="install-help-close" aria-label="Close instructions" onClick={() => setHelp(false)}><X size={19} /></button>
            <div className="install-app-mark install-app-mark-large"><img src={`${import.meta.env.BASE_URL}imgs/icon-192.png`} alt="Altar at the Gates" /></div>
            <h2 id="install-help-title">Install Altar at the Gates</h2>
            {apple ? (
              <ol>
                <li>Open this website in <strong>Safari</strong>.</li>
                <li>Tap the <strong>Share</strong> icon in the browser toolbar.</li>
                <li>Choose <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.</li>
              </ol>
            ) : (
              <ol>
                <li>Open this website in <strong>Chrome, Edge, or another supported browser</strong>.</li>
                <li>Open the browser menu and choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
                <li>Confirm the installation. The app will appear with your other apps.</li>
              </ol>
            )}
            <p className="install-help-note"><Smartphone size={16} /> Installation availability depends on the device, browser and secure HTTPS hosting.</p>
            <button className="install-app-action install-help-done" onClick={() => setHelp(false)}>Got it</button>
          </section>
        </div>
      )}
    </>
  );
}
