// SI-CIKASDA Supabase Types

// Organization
export interface Organization {
  id: number;
  name: string;
  code: string;
  description?: string;
  address?: string;
  phone?: string;
  email?: string;
  created_at: string;
  updated_at: string;
}

// User
export interface User {
  id: string; // UUID from auth.users
  organization_id: number;
  name: string;
  email: string;
  phone?: string;
  role: 'admin' | 'manager' | 'user';
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Irrigation District
export interface IrrigationDistrict {
  id: number;
  organization_id: number;
  name: string;
  code: string;
  location?: string;
  area_size_hectare?: number;
  description?: string;
  created_at: string;
  updated_at: string;
}

// Asset Category
export interface AssetCategory {
  id: number;
  name: string;
  code: string;
  description?: string;
  created_at: string;
}

// Asset
export interface Asset {
  id: number;
  irrigation_district_id: number;
  category_id: number;
  name: string;
  code: string;
  asset_type?: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  condition: 'good' | 'fair' | 'poor' | 'damaged';
  year_built?: number;
  initial_value?: number;
  current_value?: number;
  status: 'active' | 'inactive' | 'decommissioned';
  description?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

// Asset with related data
export interface AssetWithRelations extends Asset {
  category?: AssetCategory;
  irrigation_district?: IrrigationDistrict;
  maintenance_records?: MaintenanceRecord[];
}

// Maintenance Record
export interface MaintenanceRecord {
  id: number;
  asset_id: number;
  maintenance_type: 'routine' | 'repair' | 'inspection' | 'critical';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'critical';
  issue_description: string;
  action_taken?: string;
  maintenance_date?: string;
  completed_date?: string;
  estimated_cost?: number;
  actual_cost?: number;
  performed_by?: string;
  created_by: string; // UUID
  created_at: string;
  updated_at: string;
}

// Asset Mutation
export interface AssetMutation {
  id: number;
  asset_id: number;
  from_organization_id?: number;
  to_organization_id?: number;
  from_location?: string;
  to_location?: string;
  mutation_type: 'transfer' | 'donation' | 'sale' | 'lease';
  mutation_date: string;
  reason?: string;
  bast_number?: string;
  bast_date?: string;
  attachment_url?: string;
  authorized_by?: string;
  created_by: string; // UUID
  created_at: string;
  updated_at: string;
}

// Chat History
export interface ChatMessage {
  id: number;
  user_id?: string; // UUID
  session_id?: string;
  user_message: string;
  bot_reply: string;
  metadata?: Record<string, any>;
  created_at: string;
}

// Activity Log
export interface ActivityLog {
  id: number;
  user_id?: string; // UUID
  action: string;
  entity_type: string;
  entity_id?: number;
  old_values?: Record<string, any>;
  new_values?: Record<string, any>;
  description?: string;
  ip_address?: string;
  created_at: string;
}

// API Response Types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface ListResponse<T> {
  data: T[];
  count: number;
  total: number;
}

// Request types
export interface CreateMaintenanceRequest {
  asset_id: number;
  maintenance_type: 'routine' | 'repair' | 'inspection' | 'critical';
  priority?: 'low' | 'medium' | 'high' | 'critical';
  issue_description: string;
  maintenance_date?: string;
  estimated_cost?: number;
}

export interface UpdateAssetRequest {
  name?: string;
  condition?: 'good' | 'fair' | 'poor' | 'damaged';
  status?: 'active' | 'inactive' | 'decommissioned';
  current_value?: number;
  notes?: string;
}

export interface CreateMutationRequest {
  asset_id: number;
  to_organization_id: number;
  mutation_type: 'transfer' | 'donation' | 'sale' | 'lease';
  mutation_date: string;
  reason?: string;
  bast_number?: string;
  bast_date?: string;
}

export interface ChatRequest {
  messages: Array<{
    text: string;
    role?: 'user' | 'assistant';
  }>;
  session_id?: string;
}

export interface ChatResponse {
  reply: string;
  session_id?: string;
}
