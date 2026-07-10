# SI-CIKASDA Supabase Schema Documentation

## Deskripsi
Schema ini dirancang untuk mendukung Sistem Informasi Manajemen Aset Irigasi (SI-CIKASDA) dengan fitur:
- Manajemen organisasi dan pengguna
- Pencatatan aset irigasi dengan GIS support
- Tracking maintenance/servis aset
- Pencatatan mutasi aset dengan BAST digital
- Chat history
- Activity audit log

## Struktur Tabel

### 1. **organizations** - Organisasi/Institusi
Menyimpan data organisasi (UPT, PU, dll)
- `id`: Primary key
- `name`: Nama organisasi unik
- `code`: Kode organisasi unik
- `address`, `phone`, `email`: Informasi kontak
- `created_at`, `updated_at`: Timestamp

### 2. **users** - Pengguna Sistem
Menyimpan data pengguna dan mengacu ke `auth.users`
- `id`: UUID yang merupakan reference dari auth.users
- `organization_id`: Foreign key ke organizations
- `role`: admin, manager, user
- `is_active`: Status aktif/non-aktif pengguna

### 3. **irrigation_districts** - Daerah Irigasi
Menyimpan data daerah irigasi/kawasan irigasi
- `id`: Primary key
- `organization_id`: FK ke organizations
- `name`: Nama daerah irigasi (Gumbasa, Paneki, dll)
- `code`: Kode unik DI
- `area_size_hectare`: Luas area dalam hektar
- `location`: Lokasi geografis

### 4. **asset_categories** - Kategori Aset
Referensi kategori aset irigasi
- Contoh: Pintu Air, Saluran, Dam, Pompa, Jembatan, dll

### 5. **assets** - Aset Irigasi
Data master aset irigasi yang tercatat
- `id`: Primary key
- `irrigation_district_id`: FK ke irrigation_districts
- `category_id`: FK ke asset_categories
- `name`: Nama aset (Pintu Air Utama DI Dolago, etc)
- `code`: Kode unik aset
- `condition`: good, fair, poor, damaged
- `latitude`, `longitude`: Koordinat GPS (untuk GIS)
- `year_built`, `initial_value`, `current_value`: Data teknis
- `status`: active, inactive, decommissioned

### 6. **maintenance_records** - Catatan Maintenance/Servis
Pencatatan setiap kali aset mengalami maintenance
- `id`: Primary key
- `asset_id`: FK ke assets
- `maintenance_type`: routine, repair, inspection, critical
- `status`: pending, in_progress, completed, cancelled
- `priority`: low, medium, high, critical
- `maintenance_date`, `completed_date`: Tanggal maintenance
- `estimated_cost`, `actual_cost`: Biaya yang diperkirakan vs aktual
- `performed_by`: Nama teknisi/petugas
- `created_by`: User ID yang membuat record

### 7. **asset_mutations** - Mutasi/Transfer Aset
Pencatatan perpindahan/mutasi aset antar organisasi
- `id`: Primary key
- `asset_id`: FK ke assets
- `from_organization_id`, `to_organization_id`: Organisasi asal dan tujuan
- `mutation_type`: transfer, donation, sale, lease
- `mutation_date`: Tanggal mutasi
- `bast_number`, `bast_date`: Nomor dan tanggal BAST (Berita Acara Serah Terima)
- `attachment_url`: URL dokumen BAST digital
- `authorized_by`: Nama yang mengotorisasi

### 8. **chat_history** - Riwayat Chat
Menyimpan percakapan dengan chatbot AI
- `user_id`: FK ke users
- `session_id`: ID session chat
- `user_message`: Pertanyaan user
- `bot_reply`: Jawaban bot
- `metadata`: Data tambahan dalam JSON

### 9. **activity_logs** - Log Aktivitas
Audit trail untuk semua perubahan data
- `user_id`: User yang melakukan aksi
- `action`: Tipe aksi (CREATE, UPDATE, DELETE)
- `entity_type`: Tipe entitas (asset, maintenance_record, etc)
- `old_values`, `new_values`: Perubahan dalam JSON
- `ip_address`: IP address pengguna

## Relasi Antar Tabel

```
organizations
├── users (many-to-one)
├── irrigation_districts (one-to-many)
└── asset_mutations (many-to-one: from/to)

irrigation_districts
└── assets (one-to-many)

assets
├── maintenance_records (one-to-many)
├── asset_mutations (one-to-many)
└── asset_categories (many-to-one)
```

## Keamanan (RLS Policies)

Semua tabel menggunakan Row Level Security untuk memastikan:
- User hanya bisa melihat data dari organisasi mereka
- User hanya bisa akses chat history milik mereka
- Activity logs terbatas pada organisasi pengguna

## Cara Menggunakan

### Deploy ke Supabase:
1. Masuk ke Supabase Dashboard
2. Buka SQL Editor
3. Copy paste isi dari `001_initial_schema.sql`
4. Jalankan query
5. (Opsional) Jalankan `002_initial_data.sql` untuk seed data awal

### Alternatif - Menggunakan Supabase CLI:
```bash
# Install supabase CLI
npm install -g supabase

# Login ke supabase
supabase login

# Link ke project
supabase link --project-ref <PROJECT_REF>

# Push migrations
supabase db push
```

## Contoh Query

### Melihat semua aset dalam suatu DI:
```sql
SELECT a.name, a.code, ac.name as category, a.condition, a.status
FROM assets a
JOIN asset_categories ac ON a.category_id = ac.id
JOIN irrigation_districts id ON a.irrigation_district_id = id.id
WHERE id.code = 'DI-DL'
ORDER BY a.name;
```

### Melihat maintenance records yang belum selesai:
```sql
SELECT a.name, mr.maintenance_type, mr.priority, mr.issue_description, mr.maintenance_date
FROM maintenance_records mr
JOIN assets a ON mr.asset_id = a.id
WHERE mr.status IN ('pending', 'in_progress')
ORDER BY mr.priority DESC, mr.maintenance_date ASC;
```

### Melihat history mutasi aset:
```sql
SELECT a.name, am.mutation_type, o1.name as dari, o2.name as ke, am.mutation_date, am.bast_number
FROM asset_mutations am
JOIN assets a ON am.asset_id = a.id
LEFT JOIN organizations o1 ON am.from_organization_id = o1.id
LEFT JOIN organizations o2 ON am.to_organization_id = o2.id
ORDER BY am.mutation_date DESC;
```

## Notes
- Gunakan timestamps dengan timezone untuk consistency
- Semua foreign keys menggunakan ON DELETE CASCADE atau SET NULL sesuai kebutuhan
- Index dibuat untuk query performance pada field yang sering difilter
- Metadata dan old_values/new_values menggunakan tipe JSONB untuk fleksibilitas
