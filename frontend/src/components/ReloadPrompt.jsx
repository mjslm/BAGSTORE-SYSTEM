import { useRegisterSW } from 'virtual:pwa-register/react';
import Icon from './Icon.jsx';

let reloading = false;

// Workbox's controlling event can arrive while the new worker is still activating.
// Wait for its precache to become active before navigating to the new application.
function reloadLatestVersion() {
  if (reloading) return;
  reloading = true;
  const navigate = () => {
    const url = new URL(window.location.href);
    url.searchParams.set('__carry_refresh', Date.now().toString());
    window.location.replace(url.href);
  };
  const worker = navigator.serviceWorker.controller;
  if (!worker || worker.state === 'activated') {
    navigate();
    return;
  }
  const finish = () => {
    window.clearTimeout(timeout);
    worker.removeEventListener('statechange', onState);
    navigate();
  };
  const onState = () => {
    if (worker.state === 'activated' || worker.state === 'redundant') finish();
  };
  const timeout = window.setTimeout(finish, 5000);
  worker.addEventListener('statechange', onState);
  onState();
}

export default function ReloadPrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onNeedReload: reloadLatestVersion,
    onRegisteredSW(url, registration) {
      if (registration && navigator.onLine) registration.update().catch(() => {});
    },
  });
  if (!offlineReady && !needRefresh) return null;
  return <aside className="pwa-toast" role="status">
    <div><strong>{needRefresh ? 'A fresh update is ready' : 'Ready for offline browsing'}</strong>
      <p>{needRefresh ? 'Reload to open the latest version.' : 'Product pages you open online are saved on this device.'}</p></div>
    {needRefresh && <button className="button" onClick={() => updateServiceWorker(true)}>Reload</button>}
    <button className="icon-button" aria-label="Close notification" onClick={() => { setOfflineReady(false); setNeedRefresh(false); }}><Icon name="close" size={18} /></button>
  </aside>;
}
