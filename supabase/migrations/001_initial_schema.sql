-- SI-CIKASDA Database Schema

-- Users/Organization Table
CREATE TABLE IF NOT EXISTS organizations (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  code VARCHAR(50) NOT NULL UNIQUE,
  description TEXT,
  address TEXT,
  phone VARCHAR(20),
  email VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::text, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::text, NOW())
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  organization_id BIGINT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  phone VARCHAR(20),
  role VARCHAR(50) NOT NULL DEFAULT 'user', -- admin, manager, user
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::text, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::text, NOW())
);

-- Irrigation Districts (Daerah Irigasi)
CREATE TABLE IF NOT EXISTS irrigation_districts (
  id BIGSERIAL PRIMARY KEY,
  organization_id BIGINT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(50) NOT NULL,
  location VARCHAR(255),
  area_size_hectare DECIMAL(10, 2),
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::text, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::text, NOW()),
  UNIQUE(organization_id, code)
);

-- Asset Categories
CREATE TABLE IF NOT EXISTS asset_categories (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  code VARCHAR(50) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::text, NOW())
);

-- Assets (Aset Irigasi)
CREATE TABLE IF NOT EXISTS assets (
  id BIGSERIAL PRIMARY KEY,
  irrigation_district_id BIGINT NOT NULL REFERENCES irrigation_districts(id) ON DELETE CASCADE,
  category_id BIGINT NOT NULL REFERENCES asset_categories(id) ON DELETE RESTRICT,
  name VARCHAR(255) NOT NULL,
  code VARCHAR(50) NOT NULL,
  asset_type VARCHAR(100), -- Pintu Air, Saluran, Dam, etc
  location VARCHAR(255),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  condition VARCHAR(50) DEFAULT 'good', -- good, fair, poor, damaged
  year_built INTEGER,
  initial_value DECIMAL(15, 2),
  current_value DECIMAL(15, 2),
  status VARCHAR(50) DEFAULT 'active', -- active, inactive, decommissioned
  description TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::text, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::text, NOW()),
  UNIQUE(irrigation_district_id, code)
);

-- Maintenance/Service Records
CREATE TABLE IF NOT EXISTS maintenance_records (
  id BIGSERIAL PRIMARY KEY,
  asset_id BIGINT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  maintenance_type VARCHAR(50) NOT NULL, -- routine, repair, inspection, critical
  status VARCHAR(50) NOT NULL DEFAULT 'pending', -- pending, in_progress, completed, cancelled
  priority VARCHAR(50) DEFAULT 'medium', -- low, medium, high, critical
  issue_description TEXT NOT NULL,
  action_taken TEXT,
  maintenance_date TIMESTAMP WITH TIME ZONE,
  completed_date TIMESTAMP WITH TIME ZONE,
  estimated_cost DECIMAL(15, 2),
  actual_cost DECIMAL(15, 2),
  performed_by VARCHAR(255),
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::text, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::text, NOW())
);

-- Asset Mutations (Mutasi Aset)
CREATE TABLE IF NOT EXISTS asset_mutations (
  id BIGSERIAL PRIMARY KEY,
  asset_id BIGINT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  from_organization_id BIGINT REFERENCES organizations(id) ON DELETE SET NULL,
  to_organization_id BIGINT REFERENCES organizations(id) ON DELETE SET NULL,
  from_location VARCHAR(255),
  to_location VARCHAR(255),
  mutation_type VARCHAR(50) NOT NULL, -- transfer, donation, sale, lease
  mutation_date DATE NOT NULL,
  reason TEXT,
  bast_number VARCHAR(100), -- BAST (Berita Acara Serah Terima) number
  bast_date DATE,
  attachment_url VARCHAR(500), -- URL to BAST document
  authorized_by VARCHAR(255),
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::text, NOW()),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::text, NOW())
);

-- Chat History
CREATE TABLE IF NOT EXISTS chat_history (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  session_id VARCHAR(100),
  user_message TEXT NOT NULL,
  bot_reply TEXT NOT NULL,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::text, NOW())
);

-- Activity Audit Log
CREATE TABLE IF NOT EXISTS activity_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id BIGINT,
  old_values JSONB,
  new_values JSONB,
  description TEXT,
  ip_address VARCHAR(45),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('UTC'::text, NOW())
);

-- Indexes for better query performance
CREATE INDEX idx_users_organization_id ON users(organization_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_irrigation_districts_organization_id ON irrigation_districts(organization_id);
CREATE INDEX idx_assets_irrigation_district_id ON assets(irrigation_district_id);
CREATE INDEX idx_assets_category_id ON assets(category_id);
CREATE INDEX idx_assets_condition ON assets(condition);
CREATE INDEX idx_maintenance_records_asset_id ON maintenance_records(asset_id);
CREATE INDEX idx_maintenance_records_status ON maintenance_records(status);
CREATE INDEX idx_maintenance_records_created_by ON maintenance_records(created_by);
CREATE INDEX idx_asset_mutations_asset_id ON asset_mutations(asset_id);
CREATE INDEX idx_asset_mutations_date ON asset_mutations(mutation_date);
CREATE INDEX idx_chat_history_user_id ON chat_history(user_id);
CREATE INDEX idx_chat_history_session_id ON chat_history(session_id);
CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_entity ON activity_logs(entity_type, entity_id);

-- RLS (Row Level Security) Policies
ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE irrigation_districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE maintenance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE asset_mutations ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Policies for organizations
CREATE POLICY "Users can view their own organization" ON organizations
  FOR SELECT USING (
    id IN (SELECT organization_id FROM users WHERE id = auth.uid())
  );

-- Policies for users
CREATE POLICY "Users can view users in their organization" ON users
  FOR SELECT USING (
    organization_id = (SELECT organization_id FROM users WHERE id = auth.uid())
  );

-- Policies for irrigation_districts
CREATE POLICY "Users can view districts in their organization" ON irrigation_districts
  FOR SELECT USING (
    organization_id = (SELECT organization_id FROM users WHERE id = auth.uid())
  );

-- Policies for assets
CREATE POLICY "Users can view assets in their organization" ON assets
  FOR SELECT USING (
    irrigation_district_id IN (
      SELECT id FROM irrigation_districts 
      WHERE organization_id = (SELECT organization_id FROM users WHERE id = auth.uid())
    )
  );

-- Policies for maintenance_records
CREATE POLICY "Users can view maintenance in their organization" ON maintenance_records
  FOR SELECT USING (
    asset_id IN (
      SELECT id FROM assets WHERE irrigation_district_id IN (
        SELECT id FROM irrigation_districts 
        WHERE organization_id = (SELECT organization_id FROM users WHERE id = auth.uid())
      )
    )
  );

-- Policies for asset_mutations
CREATE POLICY "Users can view mutations in their organization" ON asset_mutations
  FOR SELECT USING (
    asset_id IN (
      SELECT id FROM assets WHERE irrigation_district_id IN (
        SELECT id FROM irrigation_districts 
        WHERE organization_id = (SELECT organization_id FROM users WHERE id = auth.uid())
      )
    )
  );

-- Policies for chat_history
CREATE POLICY "Users can view own chat history" ON chat_history
  FOR SELECT USING (
    user_id = auth.uid()
  );

-- Policies for activity_logs
CREATE POLICY "Users can view logs in their organization" ON activity_logs
  FOR SELECT USING (
    user_id IN (
      SELECT id FROM users WHERE organization_id = (
        SELECT organization_id FROM users WHERE id = auth.uid()
      )
    )
  );
