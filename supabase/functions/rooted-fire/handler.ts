// No admin key. Ask the existing RPC for the caller's own seat using their bearer token.
interface Config { url: string; publicKey: string; secret: string; origin: string }
interface Booking { starts: string; mine: boolean }

async function pseudonym(member: string, slot: number) {
  const bytes = new TextEncoder().encode(slot + '/' + member);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  return Array.from(digest.slice(0, 16), n => n.toString(16).padStart(2, '0')).join('');
}

const berlin = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

// Public readiness bit only. Never return room details or provider errors.
let health: { until: number; ready: Promise<boolean> } | undefined;
function ready(secret: string, http: typeof fetch, now: number) {
  if (!health || health.until <= now) {
    health = {
      until: now + 60000,
      ready: http('https://api.daily.co/v1/rooms?limit=1', {
        headers: { Authorization: 'Bearer ' + secret }, signal: AbortSignal.timeout(5000),
      }).then(response => {
        void response.body?.cancel();
        return response.ok;
      }).catch(() => false),
    };
  }
  return health.ready;
}

export async function handle(request: Request, config: Config, http = fetch, now = Date.now()) {
  const headers = {
    'Access-Control-Allow-Origin': config.origin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json',
  };
  const respond = (status: number, data: object = {}) => new Response(JSON.stringify(data), { status, headers });
  if (!config.origin || request.headers.get('origin') !== config.origin) return respond(403);
  if (request.method === 'OPTIONS') return respond(200);
  if (request.method !== 'POST') return respond(405);
  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ')) return respond(401);
  const input = await request.json().catch(() => null);
  const configured = !!(config.secret && config.url && config.publicKey);
  if (input?.action === 'status') return respond(200, { ready: configured && await ready(config.secret, http, now) });
  if (!configured) return respond(503);
  const alias = typeof input?.alias === 'string' ? input.alias.trim() : '';
  const stamp = typeof input?.starts === 'string' ? Date.parse(input.starts) : NaN;
  if (!alias || alias.length > 28 || !Number.isFinite(stamp) || stamp % 60000 !== 0 ||
      !['08:00', '20:00'].includes(berlin.format(stamp))) return respond(400);
  const end = stamp + 30 * 60000;
  if (now < stamp || now >= end) return respond(403);
  try {
    const auth = { apikey: config.publicKey, authorization };
    const user = await http(config.url + '/auth/v1/user', { headers: auth });
    if (!user.ok) return respond(401);
    const identity = await user.json();
    if (!identity?.id || identity.is_anonymous) return respond(403);
    const list = await http(config.url + '/rest/v1/rpc/rooted_fire_list', {
      method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' }, body: '{}',
    });
    if (!list.ok) return respond(403);
    const bookings: Booking[] = await list.json();
    if (!bookings.some(entry => entry.mine === true && Date.parse(entry.starts) === stamp)) return respond(403);

    const room = 'rooted-' + stamp;
    const exp = end / 1000;
    const daily = (path: string, body?: object) => http('https://api.daily.co/v1/' + path, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: 'Bearer ' + config.secret, 'Content-Type': 'application/json' },
      ...(body && { body: JSON.stringify(body) }),
    });
    const path = 'rooms/' + room;
    let response = await daily(path);
    if (response.status === 404) {
      response = await daily('rooms', {
        name: room, privacy: 'private',
        properties: {
          exp, eject_at_room_exp: true, max_participants: 8, enforce_unique_user_ids: true,
          permissions: { canSend: ['audio'] }, enable_screenshare: false, enable_knocking: false,
          start_video_off: true, start_audio_off: true, enable_chat: false,
        },
      });
      // If two members arrived simultaneously, the other request may have won the race.
      if (response.status === 400 || response.status === 409) response = await daily(path);
    }
    if (!response.ok) return respond(502);
    const info = await response.json();
    if (info.privacy !== 'private' || info.name !== room || !validRoomUrl(info.url, room)) return respond(502);
    const meeting = await daily('meeting-tokens', { properties: {
      room_name: room, exp, eject_at_token_exp: true, is_owner: false,
      user_name: alias, user_id: await pseudonym(identity.id, stamp),
      start_audio_off: true, start_video_off: true, enable_screenshare: false,
      permissions: { canSend: ['audio'], canAdmin: false },
    } });
    if (!meeting.ok) return respond(502);
    const { token } = await meeting.json();
    if (!token) return respond(502);
    return respond(200, { url: info.url, token });
  } catch { return respond(502); }
}

function validRoomUrl(raw: string, room: string) {
  const url = new URL(raw);
  return url.protocol === 'https:' && url.hostname.endsWith('.daily.co') && url.pathname === '/' + room;
}
