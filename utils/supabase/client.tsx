import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './info';

export const supabase = createClient(
  `https://${projectId}.supabase.co`,
  publicAnonKey
);

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          phone: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          phone?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          phone?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          items: any[];
          total_amount: number;
          status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
          order_type: 'dine_in' | 'takeaway' | 'delivery';
          special_instructions: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          items: any[];
          total_amount: number;
          status?: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
          order_type: 'dine_in' | 'takeaway' | 'delivery';
          special_instructions?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          items?: any[];
          total_amount?: number;
          status?: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
          order_type?: 'dine_in' | 'takeaway' | 'delivery';
          special_instructions?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      reservations: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          time: string;
          party_size: number;
          table_number: number | null;
          status: 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled';
          special_requests: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          date: string;
          time: string;
          party_size: number;
          table_number?: number | null;
          status?: 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled';
          special_requests?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          date?: string;
          time?: string;
          party_size?: number;
          table_number?: number | null;
          status?: 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled';
          special_requests?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      guest_reservations: {
        Row: {
          id: string;
          date: string;
          time: string;
          party_size: number;
          contact_info: {
            name: string;
            email: string;
            phone: string;
          };
          special_requests: string | null;
          session_id: string;
          status: 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled';
          source: string;
          table_type: 'two_seater' | 'four_seater' | 'six_seater' | 'eight_seater' | 'private_dining' | null;
          table_number: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          date: string;
          time: string;
          party_size: number;
          contact_info: {
            name: string;
            email: string;
            phone: string;
          };
          special_requests?: string | null;
          session_id: string;
          status?: 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled';
          source?: string;
          table_type?: 'two_seater' | 'four_seater' | 'six_seater' | 'eight_seater' | 'private_dining' | null;
          table_number?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          date?: string;
          time?: string;
          party_size?: number;
          contact_info?: {
            name: string;
            email: string;
            phone: string;
          };
          special_requests?: string | null;
          session_id?: string;
          status?: 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled';
          source?: string;
          table_type?: 'two_seater' | 'four_seater' | 'six_seater' | 'eight_seater' | 'private_dining' | null;
          table_number?: number | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
};