import { describe, expect, it, vi } from 'vitest';
import { handle } from '../../../supabase/functions/rooted-fire/handler';

const config = { url: 'https://app.example', publicKey: 'example', secret: 'example-secret', origin: 'https://test.example' };
const starts = '2026-12-17T19:00:00.000Z';
const stamp = Date.parse(starts);
const name = 'rooted-' + stamp;
const url = 'https://test.daily.co/' + name;
const room = { url, name, privacy: 'private' };
function request(origin = config.origin, input: object = { starts, alias: 'Gast' }) {
  return new Request('https://app.example/functions/v1/rooted-fire', {
    method: 'POST', headers: { origin, authorization: 'Bearer session' },
    body: JSON.stringify(input),
  });
}
function stub(...responses: Response[]) {
  return vi.fn(async (_url: RequestInfo | URL, _options?: RequestInit) => responses.shift() || new Response(null, { status: 500 }));
}
const ok = (payload: unknown) => Response.json(payload);
const user = () => ok({ id: 'guest-example' });
const booked = () => ok([{ starts: '2026-12-17T19:00:00+00:00', mine: true }]);

describe('rooted-fire access', () => {
  it('only reports provider readiness and cannot mint tokens via the status check', async () => {
    const http = stub(ok({ data: [{ name: 'hidden' }] }));
    const status = () => request(config.origin, { action: 'status' });
    expect(await (await handle(status(), { ...config, secret: '' }, http, stamp)).json()).toEqual({ ready: false });
    expect(await (await handle(status(), config, http, stamp)).json()).toEqual({ ready: true });
    expect(await (await handle(status(), config, http, stamp)).json()).toEqual({ ready: true });
    expect(http).toHaveBeenCalledOnce();
    expect(http.mock.calls[0][0]).toBe('https://api.daily.co/v1/rooms?limit=1');
  });

  it('only accepts the Berlin morning and evening starts, including summer time', async () => {
    for (const [time, status] of [['06:00', 401], ['07:00', 400], ['18:00', 401], ['18:05', 400]] as const) {
      const starts = '2026-07-14T' + time + ':00Z';
      const http = stub(new Response(null, { status: 401 }));
      const req = request(config.origin, { starts, alias: 'Gast' });
      expect((await handle(req, config, http, Date.parse(starts))).status).toBe(status);
      expect(http).toHaveBeenCalledTimes(status === 401 ? 1 : 0);
    }
  });

  it('refuses other origins and time outside the reserved 30 minutes', async () => {
    const http = stub();
    expect((await handle(request('https://other.example'), config, http, stamp)).status).toBe(403);
    for (const now of [stamp - 1, stamp + 1800000]) {
      expect((await handle(request(), config, http, now)).status).toBe(403);
    }
    expect(http).not.toHaveBeenCalled();
  });

  it('never sends non-members or other people’s reservations to Daily', async () => {
    for (const output of [[ok({ id: 'test', is_anonymous: true })], [user(), ok([{ starts, mine: false }])],
      [user(), ok([{ starts: '2026-12-17T19:30:00Z', mine: true }])]]) {
      const http = stub(...output);
      expect((await handle(request(), config, http, stamp)).status).toBe(403);
      expect(http).toHaveBeenCalledTimes(output.length);
    }
  });

  it('enforces audio only, eight seats, pseudonymous identifiers and a room-bound expiring token', async () => {
    const http = stub(user(), booked(), new Response(null, { status: 404 }), ok(room), ok({ token: 'test-pass' }));
    const response = await handle(request(), config, http, stamp + 4000);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ token: 'test-pass', url });
    expect(response.headers.get('cache-control')).toBe('no-store');
    const calls = http.mock.calls;
    expect(calls[1][1]?.headers).toMatchObject({ authorization: 'Bearer session' });
    expect(JSON.stringify(calls.slice(2))).not.toContain('Bearer session');
    const expires = stamp / 1000 + 1800;
    expect(JSON.parse(String(calls[3][1]?.body))).toMatchObject({
      name, privacy: 'private', properties: {
        max_participants: 8, enforce_unique_user_ids: true, exp: expires, eject_at_room_exp: true,
        permissions: { canSend: ['audio'] }, enable_screenshare: false, start_audio_off: true,
      },
    });
    const pass = JSON.parse(String(calls[4][1]?.body)).properties;
    expect(pass).toMatchObject({ room_name: name, exp: expires, eject_at_token_exp: true,
      start_audio_off: true, user_name: 'Gast', is_owner: false, permissions: { canSend: ['audio'], canAdmin: false } });
    expect(pass.user_id).toMatch(/^[a-f0-9]{32}$/);
  });

  it('reuses an existing private room, including a race on first join, and rejects public rooms', async () => {
    const missing = new Response(null, { status: 404 });
    const race = new Response(null, { status: 409 });
    const http = stub(user(), booked(), missing, race, ok(room), ok({ token: 'test-pass' }));
    expect((await handle(request(), config, http, stamp)).status).toBe(200);
    const wrongRoom = stub(user(), booked(), ok({ ...room, privacy: 'public' }));
    expect((await handle(request(), config, wrongRoom, stamp)).status).toBe(502);
    expect(wrongRoom).toHaveBeenCalledTimes(3);
  });
});
