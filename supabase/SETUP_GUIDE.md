# Panduan Setup Supabase untuk SI-CIKASDA

## Prasyarat
- Akun Supabase (https://supabase.com)
- Node.js 16+
- Supabase CLI (opsional, untuk development)

## Step 1: Buat Project Supabase

1. Login ke [Supabase Dashboard](https://app.supabase.com)
2. Klik "New Project"
3. Isi form:
   - **Project Name**: SI-CIKASDA Production (atau nama sesuai kebutuhan)
   - **Database Password**: Buat password yang kuat dan aman
   - **Region**: Pilih region terdekat (Asia Southeast 1 untuk Indonesia)
4. Klik "Create new project"
5. Tunggu hingga project siap (±5 menit)

## Step 2: Deploy Schema

### Opsi A: Via SQL Editor (Mudah)

1. Di Supabase Dashboard, buka **SQL Editor**
2. Klik **New Query**
3. Copy-paste seluruh konten dari file `migrations/001_initial_schema.sql`
4. Klik **Run**
5. Ulangi untuk file `migrations/002_initial_data.sql`

### Opsi B: Via Supabase CLI (Recommended untuk Development)

```bash
# Install Supabase CLI
npm install -g supabase

# Login ke Supabase
supabase login

# Di folder project:
supabase link --project-ref <PROJECT_REF>

# Jalankan migrations
supabase db push
```

Dapatkan PROJECT_REF dari URL Supabase: `https://<PROJECT_REF>.supabase.co`

## Step 3: Konfigurasi Environment Variables

Buat file `.env` di root project:

```env
# Supabase Config
VITE_SUPABASE_URL=https://<PROJECT_REF>.supabase.co
VITE_SUPABASE_ANON_KEY=<ANON_KEY>
SUPABASE_SERVICE_ROLE_KEY=<SERVICE_ROLE_KEY>

# Atau jika menggunakan dengan Netlify Functions
SUPABASE_URL=https://<PROJECT_REF>.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<SERVICE_ROLE_KEY>
```

Dapatkan keys dari Supabase Dashboard:
1. Settings → API
2. Copy **Project URL** untuk `VITE_SUPABASE_URL`
3. Copy **anon public** key untuk `VITE_SUPABASE_ANON_KEY`
4. Copy **service_role secret** key untuk `SUPABASE_SERVICE_ROLE_KEY`

## Step 4: Setup Authentication

### Enable Email Authentication

1. Di Supabase Dashboard, buka **Authentication**
2. Klik **Providers**
3. Pastikan **Email** sudah enabled
4. Konfigurasi:
   - **Email Confirmations**: Disabled (untuk development) atau Enabled (untuk production)
   - **Redirect URLs**: Tambahkan URL frontend Anda
     - Local: `http://localhost:5173`
     - Production: `https://yourdomain.com`

### (Opsional) Enable OAuth Providers

Jika ingin SSO (Google, GitHub, dll):
1. Di **Providers**, klik provider yang diinginkan
2. Masukkan client ID dan secret dari provider
3. Set redirect URL

## Step 5: Setup Row Level Security (RLS)

RLS sudah dikonfigurasi di schema, tapi perlu diaktifkan per tabel:

```sql
-- Sudah dilakukan di migrations, tapi untuk manual:
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
-- ... (untuk semua tabel)
```

## Step 6: Konfigurasi Client di Frontend

### Contoh untuk React/Vue:

```typescript
import { createClient } from '@supabase/supabase-js';
import { CikasdasupabseService } from './supabase/client';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

const cikasda = new CikasdasupabseService(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

// Auth
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password123',
});

// Query
const { data: assets } = await cikasda.getAssetsByDistrict(1);
```

## Step 7: Buat User Admin Pertama

### Via Supabase Dashboard:

1. Authentication → Users
2. Klik **Add User** atau **Invite**
3. Masukkan email admin
4. Send invite
5. Setelah user confirm, tambahkan ke tabel `users`:

```sql
INSERT INTO users (id, organization_id, name, email, role)
VALUES (
  '<USER_ID_DARI_AUTH>',
  1,  -- organization_id
  'Admin User',
  'admin@example.com',
  'admin'
);
```

### Via Application:

Jika sudah ada form signup di aplikasi, tinggal register user baru.

## Step 8: Setup Supabase Functions (untuk Chat API)

### Deploy Chat Function ke Supabase Edge Functions:

```bash
# Buat function baru
supabase functions new chat

# Deploy
supabase functions deploy chat
```

### Update Environment di Frontend:

```javascript
window.__CIKASDA_CHAT_URL__ = 'https://<PROJECT_REF>.supabase.co/functions/v1/chat';
```

## Step 9: Setup Database Backups (Production)

1. Di Supabase Dashboard, buka **Settings → Backups**
2. Enable automated backups
3. Set backup frequency (recommended: Daily)
4. Optionally setup Point-in-time Recovery (PITR)

## Testing

### Test Schema:

```sql
-- Check if tables created
SELECT tablename FROM pg_tables WHERE schemaname = 'public';

-- Check initial data
SELECT * FROM organizations;
SELECT * FROM asset_categories;
SELECT * FROM irrigation_districts;
```

### Test dari aplikasi:

```typescript
// Test koneksi
const { data, error } = await supabase.from('organizations').select('*').limit(1);
console.log('Connection test:', { data, error });

// Test RLS (harus auth dulu)
const user = await supabase.auth.getUser();
console.log('Current user:', user);
```

## Troubleshooting

### Error: "Relation does not exist"
- Pastikan migrations sudah dijalankan
- Check: SQL Editor → View schema

### Error: "Permission denied" (RLS)
- Pastikan user sudah auth
- Check RLS policies di table settings
- Lihat query di browser console untuk debugging

### Error: "Invalid JWT"
- Pastikan VITE_SUPABASE_ANON_KEY benar
- Clear browser cache
- Re-login user

### Error: "CORS error"
- Pastikan URL frontend sudah diset di Authentication → URL Configuration
- Check function CORS headers di Edge Functions

## Production Checklist

- [ ] Enable Email Confirmation
- [ ] Setup custom domain (SSL)
- [ ] Enable database backups
- [ ] Setup monitoring/alerts
- [ ] Change service role key secara berkala
- [ ] Implement rate limiting di functions
- [ ] Enable HTTPS everywhere
- [ ] Setup logging/analytics
- [ ] Document API endpoints
- [ ] Create runbooks untuk incident response

## Resources

- [Supabase Docs](https://supabase.com/docs)
- [Supabase CLI](https://github.com/supabase/cli)
- [PostgreSQL Docs](https://www.postgresql.org/docs/)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)

## Support

Untuk pertanyaan atau issue:
1. Check Supabase docs
2. Cek error log di Supabase Dashboard
3. Buat issue di project repository
