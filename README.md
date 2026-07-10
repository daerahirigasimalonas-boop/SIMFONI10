# SI-CIKASDA Deployment

Project ini sudah disiapkan untuk deployment sederhana ke Netlify dan Supabase.

## Netlify
1. Push folder ini ke GitHub/GitLab.
2. Buka Netlify Dashboard > New site from Git.
3. Pilih repository.
4. Build settings:
   - Build command: leave empty
   - Publish directory: `.`
5. Deploy.

Fungsi API Netlify tersedia di:
- `/.netlify/functions/chat`

## Supabase
1. Buat project Supabase baru.
2. Jalankan:
   - `supabase functions new chat`
   - `supabase functions deploy chat`
3. Setelah deploy, ambil URL fungsi Edge hasil deploy.
4. Pada halaman yang dihosting, set global variable sebelum script app dimuat:

```html
<script>
  window.__CIKASDA_CHAT_URL__ = 'https://<project-ref>.supabase.co/functions/v1/chat';
</script>
```

## Variabel lingkungan
Salin `.env.example` menjadi `.env` dan isi nilai yang dibutuhkan.
