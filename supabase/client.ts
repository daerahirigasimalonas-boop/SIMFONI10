// Supabase query helpers for SI-CIKASDA

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  Asset,
  MaintenanceRecord,
  AssetMutation,
  IrrigationDistrict,
  User,
} from './types/index';

export class CikasdasupabseService {
  private supabase: SupabaseClient;

  constructor(url: string, key: string) {
    this.supabase = createClient(url, key);
  }

  // ==================== Asset Queries ====================

  /**
   * Mendapatkan semua aset dalam suatu Daerah Irigasi
   */
  async getAssetsByDistrict(districtId: number) {
    return this.supabase
      .from('assets')
      .select(
        `
        *,
        category:asset_categories(*),
        irrigation_district:irrigation_districts(*)
      `
      )
      .eq('irrigation_district_id', districtId)
      .order('name');
  }

  /**
   * Mendapatkan aset berdasarkan kondisi
   */
  async getAssetsByCondition(condition: 'good' | 'fair' | 'poor' | 'damaged') {
    return this.supabase
      .from('assets')
      .select(
        `
        *,
        category:asset_categories(*),
        irrigation_district:irrigation_districts(*)
      `
      )
      .eq('condition', condition)
      .eq('status', 'active');
  }

  /**
   * Mendapatkan detail aset dengan maintenance history
   */
  async getAssetDetail(assetId: number) {
    return this.supabase
      .from('assets')
      .select(
        `
        *,
        category:asset_categories(*),
        maintenance_records(*),
        mutations:asset_mutations(*)
      `
      )
      .eq('id', assetId)
      .single();
  }

  /**
   * Mencari aset berdasarkan nama atau kode
   */
  async searchAssets(query: string) {
    return this.supabase
      .from('assets')
      .select(
        `
        *,
        category:asset_categories(*),
        irrigation_district:irrigation_districts(*)
      `
      )
      .or(`name.ilike.%${query}%,code.ilike.%${query}%`);
  }

  // ==================== Maintenance Queries ====================

  /**
   * Mendapatkan maintenance yang pending
   */
  async getPendingMaintenanceRecords() {
    return this.supabase
      .from('maintenance_records')
      .select(
        `
        *,
        asset:assets(name, code, condition)
      `
      )
      .in('status', ['pending', 'in_progress'])
      .order('priority', { ascending: false })
      .order('maintenance_date', { ascending: true });
  }

  /**
   * Mendapatkan maintenance history untuk satu aset
   */
  async getAssetMaintenanceHistory(assetId: number) {
    return this.supabase
      .from('maintenance_records')
      .select('*')
      .eq('asset_id', assetId)
      .order('maintenance_date', { ascending: false });
  }

  /**
   * Membuat record maintenance baru
   */
  async createMaintenanceRecord(
    data: Omit<MaintenanceRecord, 'id' | 'created_at' | 'updated_at'>
  ) {
    return this.supabase.from('maintenance_records').insert([data]).select().single();
  }

  /**
   * Update status maintenance record
   */
  async updateMaintenanceStatus(
    recordId: number,
    status: 'pending' | 'in_progress' | 'completed' | 'cancelled'
  ) {
    return this.supabase
      .from('maintenance_records')
      .update({
        status,
        updated_at: new Date().toISOString(),
        ...(status === 'completed' && { completed_date: new Date().toISOString() }),
      })
      .eq('id', recordId)
      .select()
      .single();
  }

  // ==================== Mutation Queries ====================

  /**
   * Mendapatkan history mutasi aset
   */
  async getAssetMutationHistory(assetId: number) {
    return this.supabase
      .from('asset_mutations')
      .select(
        `
        *,
        asset:assets(name, code),
        from_org:organizations!from_organization_id(name),
        to_org:organizations!to_organization_id(name)
      `
      )
      .eq('asset_id', assetId)
      .order('mutation_date', { ascending: false });
  }

  /**
   * Membuat record mutasi aset baru
   */
  async createAssetMutation(data: Omit<AssetMutation, 'id' | 'created_at' | 'updated_at'>) {
    return this.supabase.from('asset_mutations').insert([data]).select().single();
  }

  // ==================== Irrigation District Queries ====================

  /**
   * Mendapatkan semua DI untuk suatu organisasi
   */
  async getDistrictsByOrganization(orgId: number) {
    return this.supabase
      .from('irrigation_districts')
      .select(
        `
        *,
        assets_count:assets(count)
      `
      )
      .eq('organization_id', orgId)
      .order('name');
  }

  /**
   * Mendapatkan statistik untuk satu DI
   */
  async getDistrictStats(districtId: number) {
    const { data } = await this.supabase
      .from('assets')
      .select('condition, status')
      .eq('irrigation_district_id', districtId);

    const assets = data as Asset[] | null;

    const stats = {
      total_assets: assets?.length || 0,
      good_condition: assets?.filter((a) => a.condition === 'good').length || 0,
      fair_condition: assets?.filter((a) => a.condition === 'fair').length || 0,
      poor_condition: assets?.filter((a) => a.condition === 'poor').length || 0,
      damaged: assets?.filter((a) => a.condition === 'damaged').length || 0,
      active_assets: assets?.filter((a) => a.status === 'active').length || 0,
    };

    return stats;
  }

  // ==================== User Queries ====================

  /**
   * Mendapatkan user saat ini dengan detail
   */
  async getCurrentUser() {
    const { data: authUser } = await this.supabase.auth.getUser();
    if (!authUser.user) return null;

    const { data: user } = await this.supabase
      .from('users')
      .select(
        `
        *,
        organization:organizations(*)
      `
      )
      .eq('id', authUser.user.id)
      .single();

    return user;
  }

  /**
   * Mendapatkan user dalam satu organisasi
   */
  async getUsersByOrganization(orgId: number) {
    return this.supabase
      .from('users')
      .select('*')
      .eq('organization_id', orgId)
      .eq('is_active', true)
      .order('name');
  }

  // ==================== Statistics/Dashboard ====================

  /**
   * Mendapatkan dashboard summary untuk satu organisasi
   */
  async getDashboardSummary(orgId: number) {
    const { data: districtsData } = await this.supabase
      .from('irrigation_districts')
      .select('id')
      .eq('organization_id', orgId);

    const districtIds = (districtsData as IrrigationDistrict[] | null)?.map((d) => d.id) || [];

    const { data: assetsData } = await this.supabase
      .from('assets')
      .select('condition, status')
      .in('irrigation_district_id', districtIds);

    const assets = assetsData as Asset[] | null;

    const { data: pendingMaintenance } = await this.supabase
      .from('maintenance_records')
      .select('id')
      .eq('status', 'pending')
      .in(
        'asset_id',
        assets?.map((a) => a.id) || []
      );

    return {
      total_districts: districtIds.length,
      total_assets: assets?.length || 0,
      critical_assets: assets?.filter((a: Asset) => a.condition === 'damaged').length || 0,
      pending_maintenance: pendingMaintenance?.length || 0,
    };
  }

  // ==================== Activity Log ====================

  /**
   * Log aktivitas pengguna
   */
  async logActivity(
    userId: string,
    action: string,
    entityType: string,
    entityId?: number,
    description?: string
  ) {
    return this.supabase.from('activity_logs').insert([
      {
        user_id: userId,
        action,
        entity_type: entityType,
        entity_id: entityId,
        description,
      },
    ]);
  }

  /**
   * Mendapatkan activity log
   */
  async getActivityLog(orgId: number, limit = 50) {
    const { data: usersData } = await this.supabase
      .from('users')
      .select('id')
      .eq('organization_id', orgId);

    const userIds = (usersData as User[] | null)?.map((u) => u.id) || [];

    return this.supabase
      .from('activity_logs')
      .select('*')
      .in('user_id', userIds)
      .order('created_at', { ascending: false })
      .limit(limit);
  }

  // ==================== Chat ====================

  /**
   * Menyimpan chat message
   */
  async saveChatMessage(
    userId: string,
    sessionId: string,
    userMessage: string,
    botReply: string,
    metadata?: Record<string, any>
  ) {
    return this.supabase
      .from('chat_history')
      .insert([
        {
          user_id: userId,
          session_id: sessionId,
          user_message: userMessage,
          bot_reply: botReply,
          metadata,
        },
      ])
      .select()
      .single();
  }

  /**
   * Mendapatkan chat history
   */
  async getChatHistory(userId: string, sessionId?: string) {
    let query = this.supabase.from('chat_history').select('*').eq('user_id', userId);

    if (sessionId) {
      query = query.eq('session_id', sessionId);
    }

    return query.order('created_at', { ascending: false }).limit(50);
  }
}
