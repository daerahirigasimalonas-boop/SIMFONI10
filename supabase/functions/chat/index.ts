import { serve } from 'https://deno.land/std@0.224.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
};

function getReply(text: string) {
  const q = String(text || '').toLowerCase();
  let reply = 'Halo! Saya AI CIKASDA siap membantu mencatat aset irigasi dan status perbaikan.';

  if (q.includes('rusak') || q.includes('servis') || q.includes('perbaikan') || q.includes('dolago')) {
    reply = 'Tercatat 24 unit aset dalam kategori perlu servis di UPT 1. Kerusakan kritis terjadi pada Pintu Air Utama DI Dolago karena sedimentasi lumpur tebal.';
  } else if (q.includes('mutasi') || q.includes('pindah') || q.includes('bast') || q.includes('peran')) {
    reply = 'Sistem mendukung pencatatan mutasi digital dengan pembuatan BAST langsung.';
  } else if (q.includes('peta') || q.includes('gis') || q.includes('di')) {
    reply = 'WebGIS menampilkan 15 Daerah Irigasi andalan UPT 1, mulai dari Gumbasa, Paneki, Kekeloe, hingga Air Terang.';
  }

  return reply;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }

  try {
    const payload = await req.json();
    const messages = Array.isArray(payload.messages) ? payload.messages : [];
    const lastMessage = messages[messages.length - 1];

    if (!lastMessage || typeof lastMessage.text !== 'string' || !lastMessage.text.trim()) {
      return new Response(JSON.stringify({ error: 'Empty prompt' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' }
      });
    }

    return new Response(JSON.stringify({ reply: getReply(lastMessage.text) }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
