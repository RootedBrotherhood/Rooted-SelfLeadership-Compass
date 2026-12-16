import { handle } from './handler.ts';

Deno.serve(request => handle(request, {
  url: Deno.env.get('SUPABASE_URL') || '',
  publicKey: Deno.env.get('SUPABASE_ANON_KEY') || '',
  secret: Deno.env.get('DAILY_API_KEY') || '',
  origin: Deno.env.get('ROOTED_APP_ORIGIN') || 'https://rooted-self-leadership-compass.vercel.app',
}));
