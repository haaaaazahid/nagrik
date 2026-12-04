import React, { useEffect, useState } from 'react';
import { Download, X, Smartphone, Monitor } from 'lucide-react';

const DISMISS_KEY = 'nagrik-install-dismissed-at';
const DISMISS_FOR = 7 * 24 * 60 * 60 * 1000;

const isStandalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  window.navigator.standalone === true;

const isIOS = () =>
  /iphone|ipad|ipod/i.test(window.navigator.userAgent) &&
  !window.navigator.userAgent.includes('CriOS');

export default function InstallAppPrompt() {
  const [installEvent, setInstallEvent] = useState(null);
  const [visible, setVisible] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    if (isStandalone()) return;

    const dismissedAt = Number(localStorage.getItem(DISMISS_KEY) || 0);
    if (Date.now() - dismissedAt < DISMISS_FOR) return;

    setIos(isIOS());

    const showPrompt = () => {
      window.setTimeout(() => setVisible(true), 4500);
    };

    const handleBeforeInstall = (event) => {
      event.preventDefault();
      setInstallEvent(event);
      showPrompt();
    };

    const handleInstalled = () => {
      setVisible(false);
      setInstallEvent(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleInstalled);

    // Show the install card on every browser; use native prompt where available and instructions otherwise.
    showPrompt();

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
    setVisible(false);
  };

  const install = async () => {
    if (!installEvent) {
      setShowInstructions(true);
      return;
    }

    setInstalling(true);
    try {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      if (choice?.outcome === 'accepted') setVisible(false);
      else setShowInstructions(false);
      setInstallEvent(null);
    } catch (error) {
      console.error('NAGRIK installation prompt failed:', error);
      setShowInstructions(true);
    } finally {
      setInstalling(false);
    }
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-5 left-4 right-4 z-[2000] mx-auto max-w-md">
      <div className="rounded-3xl border border-white/10 bg-[#15151f]/95 p-5 shadow-2xl backdrop-blur-xl">
        <div className="flex items-start gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary">
            <Download size={23} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-base font-black text-white">Get the NAGRIK app</div>
            <p className="mt-1 text-sm leading-relaxed text-gray-400">
              Add NAGRIK to your home screen for a faster, app-like experience.
            </p>
          </div>
          <button onClick={dismiss} aria-label="Dismiss install prompt" className="rounded-lg p-1 text-gray-400 hover:bg-white/10 hover:text-white">
            <X size={18} />
          </button>
        </div>

        {showInstructions ? (
          <div className="mt-4 rounded-2xl bg-white/5 p-3 text-sm text-gray-300">
            {ios ? (
              <>In Safari, tap <strong>Share</strong>, then choose <strong>Add to Home Screen</strong>.</>
            ) : (
              <>Open your browser menu and choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.</>
            )}
          </div>
        ) : null}

        <div className="mt-4 flex gap-2">
          <button
            onClick={install}
            disabled={installing}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-xs font-black uppercase tracking-wider text-white transition hover:opacity-90 disabled:opacity-60"
          >
            <Download size={16} />
            {installing ? 'Opening…' : installEvent ? 'Install app' : 'How to install'}
          </button>
          <button onClick={dismiss} className="rounded-xl border border-white/10 px-4 py-3 text-xs font-bold text-gray-300 hover:bg-white/5">
            Not now
          </button>
        </div>
        <div className="mt-3 flex items-center justify-center gap-4 text-[10px] font-semibold uppercase tracking-wider text-gray-500">
          <span className="flex items-center gap-1"><Smartphone size={12} /> Mobile</span>
          <span className="flex items-center gap-1"><Monitor size={12} /> Desktop</span>
        </div>
      </div>
    </div>
  );
}