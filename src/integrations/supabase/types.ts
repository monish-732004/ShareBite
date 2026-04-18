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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      assignments: {
        Row: {
          acceptance_id: string
          accepted_quantity: number | null
          created_at: string
          donation_id: string | null
          delivered_at: string | null
          id: string
          ngo_id: string | null
          picked_up_at: string | null
          status: Database["public"]["Enums"]["donation_status"]
          updated_at: string
          volunteer_id: string
        }
        Insert: {
          acceptance_id: string
          accepted_quantity?: number | null
          created_at?: string
          donation_id?: string | null
          delivered_at?: string | null
          id?: string
          ngo_id?: string | null
          picked_up_at?: string | null
          status?: Database["public"]["Enums"]["donation_status"]
          updated_at?: string
          volunteer_id: string
        }
        Update: {
          acceptance_id?: string
          accepted_quantity?: number | null
          created_at?: string
          donation_id?: string | null
          delivered_at?: string | null
          id?: string
          ngo_id?: string | null
          picked_up_at?: string | null
          status?: Database["public"]["Enums"]["donation_status"]
          updated_at?: string
          volunteer_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "assignments_acceptance_id_fkey"
            columns: ["acceptance_id"]
            isOneToOne: false
            referencedRelation: "donation_acceptances"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "donations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_ngo_id_fkey"
            columns: ["ngo_id"]
            isOneToOne: false
            referencedRelation: "ngos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assignments_volunteer_id_fkey"
            columns: ["volunteer_id"]
            isOneToOne: false
            referencedRelation: "volunteers"
            referencedColumns: ["id"]
          },
        ]
      }
      donation_acceptances: {
        Row: {
          created_at: string
          donation_id: string
          id: string
          ngo_id: string
          quantity_accepted: number
          status: Database["public"]["Enums"]["donation_status"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          donation_id: string
          id?: string
          ngo_id: string
          quantity_accepted: number
          status?: Database["public"]["Enums"]["donation_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          donation_id?: string
          id?: string
          ngo_id?: string
          quantity_accepted?: number
          status?: Database["public"]["Enums"]["donation_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "donation_acceptances_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "donations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "donation_acceptances_ngo_id_fkey"
            columns: ["ngo_id"]
            isOneToOne: false
            referencedRelation: "ngos"
            referencedColumns: ["id"]
          },
        ]
      }
      donations: {
        Row: {
          created_at: string
          expiration_time: string
          food_title: string
          food_type: Database["public"]["Enums"]["food_type"] | null
          id: string
          institution_id: string
          location: string | null
          notes: string | null
          pickup_time_window: string
          preparation_time: string
          quantity: number
          remaining_quantity: number
          status: Database["public"]["Enums"]["donation_status"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          expiration_time: string
          food_title: string
          food_type?: Database["public"]["Enums"]["food_type"] | null
          id?: string
          institution_id: string
          location?: string | null
          notes?: string | null
          pickup_time_window: string
          preparation_time: string
          quantity: number
          remaining_quantity: number
          status?: Database["public"]["Enums"]["donation_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          expiration_time?: string
          food_title?: string
          food_type?: Database["public"]["Enums"]["food_type"] | null
          id?: string
          institution_id?: string
          location?: string | null
          notes?: string | null
          pickup_time_window?: string
          preparation_time?: string
          quantity?: number
          remaining_quantity?: number
          status?: Database["public"]["Enums"]["donation_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "donations_institution_id_fkey"
            columns: ["institution_id"]
            isOneToOne: false
            referencedRelation: "institutions"
            referencedColumns: ["id"]
          },
        ]
      }
      feedback: {
        Row: {
          comment: string | null
          created_at: string
          donation_id: string
          id: string
          rating: number | null
          user_id: string
        }
        Insert: {
          comment?: string | null
          created_at?: string
          donation_id: string
          id?: string
          rating?: number | null
          user_id: string
        }
        Update: {
          comment?: string | null
          created_at?: string
          donation_id?: string
          id?: string
          rating?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "feedback_donation_id_fkey"
            columns: ["donation_id"]
            isOneToOne: false
            referencedRelation: "donations"
            referencedColumns: ["id"]
          },
        ]
      }
      institutions: {
        Row: {
          admin_name: string
          created_at: string
          email: string | null
          id: string
          institution_name: string
          location: string
          phone: string | null
          safety_confirmed: boolean
          updated_at: string
          user_id: string
        }
        Insert: {
          admin_name: string
          created_at?: string
          email?: string | null
          id?: string
          institution_name: string
          location: string
          phone?: string | null
          safety_confirmed?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          admin_name?: string
          created_at?: string
          email?: string | null
          id?: string
          institution_name?: string
          location?: string
          phone?: string | null
          safety_confirmed?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ngos: {
        Row: {
          area: string
          contact_person: string
          created_at: string
          id: string
          ngo_name: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          area: string
          contact_person: string
          created_at?: string
          id?: string
          ngo_name: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          area?: string
          contact_person?: string
          created_at?: string
          id?: string
          ngo_name?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          message: string
          read: boolean
          title: string
          type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message: string
          read?: boolean
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          read?: boolean
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      volunteers: {
        Row: {
          availability: string | null
          created_at: string
          id: string
          name: string
          ngo_name: string | null
          phone: string | null
          updated_at: string
          user_id: string
          volunteer_role: Database["public"]["Enums"]["volunteer_role"]
        }
        Insert: {
          availability?: string | null
          created_at?: string
          id?: string
          name: string
          ngo_name?: string | null
          phone?: string | null
          updated_at?: string
          user_id: string
          volunteer_role?: Database["public"]["Enums"]["volunteer_role"]
        }
        Update: {
          availability?: string | null
          created_at?: string
          id?: string
          name?: string
          ngo_name?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string
          volunteer_role?: Database["public"]["Enums"]["volunteer_role"]
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      accept_donation_partial: {
        Args: {
          _donation_id: string
          _ngo_id: string
          _accepted_quantity: number
        }
        Returns: Database["public"]["Tables"]["donation_acceptances"]["Row"]
      }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      recompute_donation_status: {
        Args: { _donation_id: string }
        Returns: Database["public"]["Enums"]["donation_status"]
      }
      update_delivery_assignment_status: {
        Args: {
          _assignment_id: string
          _next_status: Database["public"]["Enums"]["donation_status"]
        }
        Returns: Database["public"]["Tables"]["assignments"]["Row"]
      }
      volunteer_accept_delivery: {
        Args: { _acceptance_id: string; _volunteer_id: string }
        Returns: Database["public"]["Tables"]["assignments"]["Row"]
      }
    }
    Enums: {
      app_role: "institution" | "ngo" | "volunteer" | "admin"
      donation_status:
        | "pending"
        | "accepted"
        | "assigned"
        | "picked_up"
        | "delivered"
        | "expired"
      food_type: "veg" | "non_veg"
      volunteer_role: "volunteer" | "driver"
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
    Enums: {
      app_role: ["institution", "ngo", "volunteer", "admin"],
      donation_status: [
        "pending",
        "accepted",
        "assigned",
        "picked_up",
        "delivered",
        "expired",
      ],
      food_type: ["veg", "non_veg"],
      volunteer_role: ["volunteer", "driver"],
    },
  },
} as const
