export async function handler(event) {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' })
    };
  }

  try {
    const payload = event.body ? JSON.parse(event.body) : {};
    const messages = Array.isArray(payload.messages) ? payload.messages : [];
    const lastMessage = messages[messages.length - 1];

    if (!lastMessage || typeof lastMessage.text !== 'string' || !lastMessage.text.trim()) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Empty prompt' })
      };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ reply: getReply(lastMessage.text) })
    };
  } catch (error) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({ error: 'Invalid JSON body' })
    };
  }
}

function getReply(text) {
  const q = String(text || '').toLowerCase();
  let reply = 'Halo! Saya AI CIKASDA siap membantu mencatat aset irigasi dan status perbaikan.';

  if (q.includes('rusak') || q.includes('servis') || q.includes('perbaikan') || q.includes('dolago')) {
    reply = 'Tercatat 24 unit aset dalam kategori perlu servis di UPT 1. Kerusakan kritis terjadi pada Pintu Air Utama DI Dolago karena sedimentasi lumpur tebal.';
  } else if (q.includes('mutasi') || q.includes('pindah') || q.includes('bast') || q.includes('peran')) {
    reply = 'Sistem mendukung pencatatan mutasi digital dengan pembuatan BAST langsung.';
  } else if (q.includes('peta') || q.includes('gis') || q.includes('di')) {
    reply = 'WebGIS menampilkan 15 Daerah Irigasi andalan UPT 1, mulai dari Gumbasa, Paneki, Kekeloe, hingga Air Terang.';
  } else if (q.includes('vscode') || q.includes('jalankan') || q.includes('lokal') || q.includes('deploy') || q.includes('netlify') || q.includes('supabase')) {
    reply = 'Untuk deployment, frontend dapat dihosting di Netlify sementara endpoint chat dibungkus dengan fungsi serverless yang siap dipakai dari Supabase atau Netlify.';
  }

  return reply;
}
