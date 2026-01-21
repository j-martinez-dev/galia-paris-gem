export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      gallery_images: {
        Row: {
          created_at: string
          display_order: number
          id: string
          image_url: string
          is_visible: boolean
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_order?: number
          id?: string
          image_url: string
          is_visible?: boolean
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: string
          image_url?: string
          is_visible?: boolean
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      gift_voucher_requests: {
        Row: {
          created_at: string
          email: string
          first_name: string
          gift_voucher_id: string
          id: string
          last_name: string
          phone: string
          status: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          first_name: string
          gift_voucher_id: string
          id?: string
          last_name: string
          phone: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          first_name?: string
          gift_voucher_id?: string
          id?: string
          last_name?: string
          phone?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gift_voucher_requests_gift_voucher_id_fkey"
            columns: ["gift_voucher_id"]
            isOneToOne: false
            referencedRelation: "gift_vouchers"
            referencedColumns: ["id"]
          },
        ]
      }
      gift_vouchers: {
        Row: {
          created_at: string
          display_order: number
          id: string
          image_url: string
          inclusions_en: Json
          inclusions_es: Json
          inclusions_fr: Json
          is_active: boolean
          options_en: Json
          options_es: Json
          options_fr: Json
          price: number
          title_en: string
          title_es: string
          title_fr: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          display_order?: number
          id?: string
          image_url: string
          inclusions_en?: Json
          inclusions_es?: Json
          inclusions_fr?: Json
          is_active?: boolean
          options_en?: Json
          options_es?: Json
          options_fr?: Json
          price: number
          title_en: string
          title_es: string
          title_fr: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_order?: number
          id?: string
          image_url?: string
          inclusions_en?: Json
          inclusions_es?: Json
          inclusions_fr?: Json
          is_active?: boolean
          options_en?: Json
          options_es?: Json
          options_fr?: Json
          price?: number
          title_en?: string
          title_es?: string
          title_fr?: string
          updated_at?: string
        }
        Relationships: []
      }
      group_reservations: {
        Row: {
          allergies: string | null
          arrival_departure_time: string | null
          created_at: string
          date: string
          email: string
          flexibility: string | null
          gift_voucher_number: string | null
          guests: number
          has_gift_voucher: boolean | null
          id: string
          meal_type: string
          message: string | null
          name: string
          occasion: string | null
          phone: string
          status: string
          time_slot: string
          updated_at: string
        }
        Insert: {
          allergies?: string | null
          arrival_departure_time?: string | null
          created_at?: string
          date: string
          email: string
          flexibility?: string | null
          gift_voucher_number?: string | null
          guests: number
          has_gift_voucher?: boolean | null
          id?: string
          meal_type: string
          message?: string | null
          name: string
          occasion?: string | null
          phone: string
          status?: string
          time_slot: string
          updated_at?: string
        }
        Update: {
          allergies?: string | null
          arrival_departure_time?: string | null
          created_at?: string
          date?: string
          email?: string
          flexibility?: string | null
          gift_voucher_number?: string | null
          guests?: number
          has_gift_voucher?: boolean | null
          id?: string
          meal_type?: string
          message?: string | null
          name?: string
          occasion?: string | null
          phone?: string
          status?: string
          time_slot?: string
          updated_at?: string
        }
        Relationships: []
      }
      menu_items: {
        Row: {
          category: string
          created_at: string
          description: string
          description_en: string
          description_es: string
          description_fr: string
          display_order: number
          id: string
          is_available: boolean
          name: string
          name_en: string
          name_es: string
          name_fr: string
          price: number
          updated_at: string
        }
        Insert: {
          category: string
          created_at?: string
          description: string
          description_en: string
          description_es: string
          description_fr: string
          display_order?: number
          id?: string
          is_available?: boolean
          name: string
          name_en: string
          name_es: string
          name_fr: string
          price: number
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          description_en?: string
          description_es?: string
          description_fr?: string
          display_order?: number
          id?: string
          is_available?: boolean
          name?: string
          name_en?: string
          name_es?: string
          name_fr?: string
          price?: number
          updated_at?: string
        }
        Relationships: []
      }
      opening_hours: {
        Row: {
          created_at: string
          day_of_week: number
          dinner_close_time: string | null
          dinner_open_time: string | null
          id: string
          is_closed: boolean
          is_dinner_closed: boolean
          is_lunch_closed: boolean
          lunch_close_time: string | null
          lunch_open_time: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          day_of_week: number
          dinner_close_time?: string | null
          dinner_open_time?: string | null
          id?: string
          is_closed?: boolean
          is_dinner_closed?: boolean
          is_lunch_closed?: boolean
          lunch_close_time?: string | null
          lunch_open_time?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          day_of_week?: number
          dinner_close_time?: string | null
          dinner_open_time?: string | null
          id?: string
          is_closed?: boolean
          is_dinner_closed?: boolean
          is_lunch_closed?: boolean
          lunch_close_time?: string | null
          lunch_open_time?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      opening_hours_exceptions: {
        Row: {
          created_at: string
          date: string
          dinner_close_time: string | null
          dinner_open_time: string | null
          id: string
          is_closed: boolean
          is_dinner_closed: boolean
          is_lunch_closed: boolean
          lunch_close_time: string | null
          lunch_open_time: string | null
          reason: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          date: string
          dinner_close_time?: string | null
          dinner_open_time?: string | null
          id?: string
          is_closed?: boolean
          is_dinner_closed?: boolean
          is_lunch_closed?: boolean
          lunch_close_time?: string | null
          lunch_open_time?: string | null
          reason?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          date?: string
          dinner_close_time?: string | null
          dinner_open_time?: string | null
          id?: string
          is_closed?: boolean
          is_dinner_closed?: boolean
          is_lunch_closed?: boolean
          lunch_close_time?: string | null
          lunch_open_time?: string | null
          reason?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      reservations: {
        Row: {
          created_at: string
          date: string
          email: string
          gift_voucher_number: string | null
          guests: number
          has_gift_voucher: boolean | null
          id: string
          message: string | null
          name: string
          phone: string
          status: string
          time: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          date: string
          email: string
          gift_voucher_number?: string | null
          guests: number
          has_gift_voucher?: boolean | null
          id?: string
          message?: string | null
          name: string
          phone: string
          status?: string
          time: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          date?: string
          email?: string
          gift_voucher_number?: string | null
          guests?: number
          has_gift_voucher?: boolean | null
          id?: string
          message?: string | null
          name?: string
          phone?: string
          status?: string
          time?: string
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

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
