import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          role: 'admin' | 'staff';
          phone: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name: string;
          role: 'admin' | 'staff';
          phone?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          full_name?: string;
          role?: 'admin' | 'staff';
          phone?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      properties: {
        Row: {
          id: string;
          name: string;
          location: string;
          property_type: 'apartment' | 'house' | 'estate' | 'commercial';
          caretaker_name: string | null;
          caretaker_contact: string | null;
          total_units: number;
          notes: string;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          location: string;
          property_type: 'apartment' | 'house' | 'estate' | 'commercial';
          caretaker_name?: string | null;
          caretaker_contact?: string | null;
          total_units?: number;
          notes?: string;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          location?: string;
          property_type?: 'apartment' | 'house' | 'estate' | 'commercial';
          caretaker_name?: string | null;
          caretaker_contact?: string | null;
          total_units?: number;
          notes?: string;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      units: {
        Row: {
          id: string;
          property_id: string;
          unit_number: string;
          rent_amount: number;
          is_occupied: boolean;
          tenant_name: string;
          tenant_contact: string;
          tenant_email: string;
          lease_start_date: string | null;
          lease_end_date: string | null;
          notes: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          property_id: string;
          unit_number: string;
          rent_amount: number;
          is_occupied?: boolean;
          tenant_name?: string;
          tenant_contact?: string;
          tenant_email?: string;
          lease_start_date?: string | null;
          lease_end_date?: string | null;
          notes?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          property_id?: string;
          unit_number?: string;
          rent_amount?: number;
          is_occupied?: boolean;
          tenant_name?: string;
          tenant_contact?: string;
          tenant_email?: string;
          lease_start_date?: string | null;
          lease_end_date?: string | null;
          notes?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      payments: {
        Row: {
          id: string;
          unit_id: string;
          property_id: string;
          amount: number;
          payment_date: string;
          payment_method: 'cash' | 'bank_transfer' | 'mobile_money' | 'cheque';
          payment_status: 'paid' | 'pending' | 'late' | 'partial';
          payment_period: string;
          receipt_number: string | null;
          notes: string;
          recorded_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          unit_id: string;
          property_id: string;
          amount: number;
          payment_date?: string;
          payment_method: 'cash' | 'bank_transfer' | 'mobile_money' | 'cheque';
          payment_status?: 'paid' | 'pending' | 'late' | 'partial';
          payment_period: string;
          receipt_number?: string | null;
          notes?: string;
          recorded_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          unit_id?: string;
          property_id?: string;
          amount?: number;
          payment_date?: string;
          payment_method?: 'cash' | 'bank_transfer' | 'mobile_money' | 'cheque';
          payment_status?: 'paid' | 'pending' | 'late' | 'partial';
          payment_period?: string;
          receipt_number?: string | null;
          notes?: string;
          recorded_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      messages: {
        Row: {
          id: string;
          title: string;
          content: string;
          message_type: 'payment_confirmation' | 'system_alert' | 'general';
          related_payment_id: string | null;
          related_property_id: string | null;
          sender_id: string | null;
          is_read: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          content: string;
          message_type?: 'payment_confirmation' | 'system_alert' | 'general';
          related_payment_id?: string | null;
          related_property_id?: string | null;
          sender_id?: string | null;
          is_read?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          content?: string;
          message_type?: 'payment_confirmation' | 'system_alert' | 'general';
          related_payment_id?: string | null;
          related_property_id?: string | null;
          sender_id?: string | null;
          is_read?: boolean;
          created_at?: string;
        };
      };
      system_settings: {
        Row: {
          id: string;
          setting_key: string;
          setting_value: string;
          updated_by: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          setting_key: string;
          setting_value: string;
          updated_by?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          setting_key?: string;
          setting_value?: string;
          updated_by?: string | null;
          updated_at?: string;
        };
      };
    };
  };
};
