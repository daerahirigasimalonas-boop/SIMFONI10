-- Initial data for SI-CIKASDA

-- Insert default asset categories
INSERT INTO asset_categories (name, code, description) VALUES
  ('Pintu Air', 'PA', 'Pintu pengendalian aliran air'),
  ('Saluran', 'SC', 'Saluran irigasi utama dan sekunder'),
  ('Dam/Bendungan', 'DM', 'Struktur bendungan/dam'),
  ('Pompa', 'PM', 'Pompa air irigasi'),
  ('Jembatan', 'JB', 'Jembatan pengamat dan akses'),
  ('Pos Penga mat', 'PP', 'Pos pengamat/monitoring'),
  ('Lainnya', 'LN', 'Kategori aset lainnya')
ON CONFLICT (code) DO NOTHING;

-- Insert default organization (example)
INSERT INTO organizations (name, code, description, address, phone, email) VALUES
  ('UPT 1 Dinas PUPR Sultra', 'UPT1', 'Unit Pelaksana Teknis Dinas Pekerjaan Umum dan Penataan Ruang', 'Kendari, Sulawesi Tenggara', '(0401) xxx-xxxx', 'contact@uptbplkendari.go.id')
ON CONFLICT (code) DO NOTHING;

-- Insert irrigation districts
INSERT INTO irrigation_districts (organization_id, name, code, location, area_size_hectare, description)
SELECT id, 'DI Gumbasa', 'DI-GM', 'Kendari', 5000.00, 'Daerah Irigasi Gumbasa' FROM organizations WHERE code = 'UPT1'
UNION ALL SELECT id, 'DI Paneki', 'DI-PN', 'Kendari', 3500.00, 'Daerah Irigasi Paneki' FROM organizations WHERE code = 'UPT1'
UNION ALL SELECT id, 'DI Kekeloe', 'DI-KK', 'Kendari', 2800.00, 'Daerah Irigasi Kekeloe' FROM organizations WHERE code = 'UPT1'
UNION ALL SELECT id, 'DI Air Terang', 'DI-AT', 'Kendari', 3200.00, 'Daerah Irigasi Air Terang' FROM organizations WHERE code = 'UPT1'
UNION ALL SELECT id, 'DI Dolago', 'DI-DL', 'Kendari', 2200.00, 'Daerah Irigasi Dolago' FROM organizations WHERE code = 'UPT1'
ON CONFLICT (organization_id, code) DO NOTHING;
