const cdn = 'https://cdn.discordapp.com';
const isDiscordId = value => typeof value === 'string' && /^\d{15,20}$/.test(value);
const iconHash = /^(?:a_)?[a-f0-9]{32}$/i;

// Activity data can contain user-supplied URLs. Only load images from the
// service CDNs, including Discord's proxy for external rich presence art.
function imageUrl(value) {
  if (typeof value !== 'string') return '';
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password) return '';
    if (url.origin === cdn || url.origin === 'https://media.discordapp.net') return url.href;
    if (url.origin === 'https://i.scdn.co' && url.pathname.startsWith('/image/')) return url.href;
  } catch { /* Missing or malformed artwork. */ }
  return '';
}

function asset(id, value) {
  if (typeof value !== 'string') return '';
  if (id && isDiscordId(value)) return cdn + '/app-assets/' + id + '/' + value + '.png?size=128';
  if (value.startsWith('mp:')) return imageUrl('https://media.discordapp.net/' + value.slice(3));
  return imageUrl(value);
}

export function activityArt(game, song) {
  if (!game) return {src: imageUrl(song?.album_art_url), appId: ''};
  const appId = isDiscordId(game.application_id) ? game.application_id : '';
  const src = asset(appId, game.assets?.large_image) || asset(appId, game.assets?.small_image);
  return {src, appId};
}

// Discord frequently reports just an application ID for a running game.
export async function applicationIcons(appId, signal) {
  if (!isDiscordId(appId)) return [];
  const response = await fetch('https://discord.com/api/v10/applications/' + appId + '/rpc', {
    signal, credentials: 'omit', referrerPolicy: 'no-referrer'
  });
  if (!response.ok) return [];
  const app = await response.json();
  if (app?.id !== appId) return [];
  return [app.icon, app.cover_image]
    .filter(hash => typeof hash === 'string' && iconHash.test(hash))
    .map(hash => cdn + '/app-icons/' + appId + '/' + hash + '.png?size=128');
}
