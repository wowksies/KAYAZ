'use strict';
(() => {
  const form = document.getElementById('launcherKeyForm');
  const key = document.getElementById('launcherKey');
  const verify = document.getElementById('verifyKey');
  const download = document.getElementById('downloadLauncher');
  const status = document.getElementById('downloadStatus');
  let busy = false;
  let expiry;
  const message = text => { status.textContent = text; };
  const reset = () => { clearTimeout(expiry); download.hidden = true; form.hidden = false; };
  const post = action => fetch('/api/redeem?launcher=' + action, {
    method: 'POST', credentials: 'same-origin', cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(action === 'authorize' ? { key: key.value } : {})
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    busy = true;
    verify.disabled = true;
    message('Checking your key…');
    try {
      const response = await post('authorize');
      key.value = '';
      const data = await response.json();
      if (!response.ok || data.ok !== true) throw new Error(data.error || 'Could not verify your key.');
      form.hidden = true;
      download.hidden = false;
      message('Your download is ready. Save it now; this release can be downloaded once.');
      expiry = setTimeout(() => { reset(); message('Download unlock expired. Verify your key again.'); }, data.expiresIn * 1000);
    } catch (error) { message(error.message || 'Could not verify your key. Please try again.'); }
    finally { key.value = ''; busy = false; verify.disabled = false; }
  });
  download.addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    clearTimeout(expiry);
    download.disabled = true;
    message('Preparing your download…');
    try {
      const response = await post('download');
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Download unavailable.');
      }
      if (!response.headers.get('content-type')?.startsWith('application/octet-stream')) throw new Error('Download unavailable.');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'KAYAZ.exe';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      download.hidden = true;
      message('Download sent to your browser. Keep the file safe. If it did not save, contact support.');
    } catch (error) { reset(); message(error.message || 'Download interrupted. Contact support if it was already claimed.'); }
    finally { busy = false; download.disabled = false; }
  });
  // Clear a restored page rather than displaying a stale download button.
  window.addEventListener('pageshow', event => { if (event.persisted) { key.value = ''; reset(); } });
})();
