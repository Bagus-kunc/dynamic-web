export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      sidebar_menus: {
        Row: {
          id: string
          label: string
          path: string
          icon: string
          sort_order: number
          is_active: boolean
          bg_color: string | null
          text_color: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          label: string
          path?: string
          icon?: string
          sort_order?: number
          is_active?: boolean
          bg_color?: string | null
          text_color?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          label?: string
          path?: string
          icon?: string
          sort_order?: number
          is_active?: boolean
          bg_color?: string | null
          text_color?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      page_layouts: {
        Row: {
          id: string
          path: string
          title: string | null
          description: string | null
          blocks: Json
          bg_color: string | null
          text_color: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          path: string
          title?: string | null
          description?: string | null
          blocks?: Json
          bg_color?: string | null
          text_color?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          path?: string
          title?: string | null
          description?: string | null
          blocks?: Json
          bg_color?: string | null
          text_color?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          id: string
          data: Json
          updated_at: string
        }
        Insert: {
          id: string
          data: Json
          updated_at?: string
        }
        Update: {
          id?: string
          data?: Json
          updated_at?: string
        }
        Relationships: []
      }
      sketches: {
        Row: {
          id: string
          shapes: Json
          updated_at: string
        }
        Insert: {
          id: string
          shapes: Json
          updated_at?: string
        }
        Update: {
          id?: string
          shapes?: Json
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
