import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://mvdvqimxogyojxbqsaqq.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im12ZHZxaW14b2d5b2p4YnFzYXFxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTM5MzE0NjAsImV4cCI6MjA2OTUwNzQ2MH0.tCFtJ1mg_g-vy1zf48TYvdWgO7m-u6CmkleggrZlEPo';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          first_name: string;
          last_name: string;
          phone?: string;
          birth_date?: string;
          role: 'user' | 'admin';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          first_name: string;
          last_name: string;
          phone?: string;
          birth_date?: string;
          role?: 'user' | 'admin';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          first_name?: string;
          last_name?: string;
          phone?: string;
          birth_date?: string;
          role?: 'user' | 'admin';
          updated_at?: string;
        };
      };
      categories: {
        Row: {
          id: number;
          name: string;
          slug: string;
          description?: string;
          image_url?: string;
          created_at: string;
        };
        Insert: {
          id?: number;
          name: string;
          slug: string;
          description?: string;
          image_url?: string;
          created_at?: string;
        };
        Update: {
          id?: number;
          name?: string;
          slug?: string;
          description?: string;
          image_url?: string;
        };
      };
      products: {
        Row: {
          id: number;
          name: string;
          description: string;
          price: number;
          original_price?: number;
          category_id: number;
          image_url: string;
          images: string[];
          sizes: string[];
          colors: string[];
          stock_quantity: number;
          is_new: boolean;
          is_sale: boolean;
          features: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          name: string;
          description: string;
          price: number;
          original_price?: number;
          category_id: number;
          image_url: string;
          images?: string[];
          sizes?: string[];
          colors?: string[];
          stock_quantity?: number;
          is_new?: boolean;
          is_sale?: boolean;
          features?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: number;
          name?: string;
          description?: string;
          price?: number;
          original_price?: number;
          category_id?: number;
          image_url?: string;
          images?: string[];
          sizes?: string[];
          colors?: string[];
          stock_quantity?: number;
          is_new?: boolean;
          is_sale?: boolean;
          features?: string[];
          updated_at?: string;
        };
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
          total_amount: number;
          shipping_address: any;
          payment_method: string;
          payment_status: 'pending' | 'paid' | 'failed';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          status?: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
          total_amount: number;
          shipping_address: any;
          payment_method: string;
          payment_status?: 'pending' | 'paid' | 'failed';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          status?: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
          total_amount?: number;
          shipping_address?: any;
          payment_method?: string;
          payment_status?: 'pending' | 'paid' | 'failed';
          updated_at?: string;
        };
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: number;
          quantity: number;
          price: number;
          selected_size?: string;
          selected_color?: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id: number;
          quantity: number;
          price: number;
          selected_size?: string;
          selected_color?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: number;
          quantity?: number;
          price?: number;
          selected_size?: string;
          selected_color?: string;
        };
      };
    };
  };
};