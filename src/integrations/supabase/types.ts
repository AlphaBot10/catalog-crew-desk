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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      carts: {
        Row: {
          id: string
          items: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id: string
          items?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          id?: string
          items?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          description: string
          description_ne: string
          featured: boolean
          id: string
          image_url: string
          name: string
          name_ne: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          description?: string
          description_ne?: string
          featured?: boolean
          id?: string
          image_url?: string
          name: string
          name_ne: string
          slug: string
          sort_order?: number
        }
        Update: {
          description?: string
          description_ne?: string
          featured?: boolean
          id?: string
          image_url?: string
          name?: string
          name_ne?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      contact_submissions: {
        Row: {
          created_at: string
          email: string
          id: string
          kind: string
          language: string
          message: string
          name: string
          phone: string
          status: string
          subject: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          kind?: string
          language?: string
          message: string
          name: string
          phone?: string
          status?: string
          subject?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          kind?: string
          language?: string
          message?: string
          name?: string
          phone?: string
          status?: string
          subject?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          address: string
          cart_id: string
          created_at: string
          email: string
          id: string
          items: NonNullable<Json>
          name: string
          phone: string
          status: string
          total: number
        }
        ComputedFields: never
        Insert: {
          address: string
          cart_id: string
          created_at?: string
          email: string
          id?: string
          items: NonNullable<Json>
          name: string
          phone: string
          status?: string
          total: number
        }
        Update: {
          address?: string
          cart_id?: string
          created_at?: string
          email?: string
          id?: string
          items?: NonNullable<Json>
          name?: string
          phone?: string
          status?: string
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "orders_cart_id_fkey"
            columns: ["cart_id"]
            isOneToOne: true
            referencedRelation: "carts"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          category_id: string | null
          created_at: string
          description: string
          description_ne: string
          gallery_urls: string[]
          id: string
          image_url: string
          name: string
          name_ne: string
          price: number | null
          published: boolean
          slug: string
          specifications: NonNullable<Json>
          specifications_ne: NonNullable<Json>
          stock: number
        }
        ComputedFields: never
        Insert: {
          category_id?: string | null
          created_at?: string
          description?: string
          description_ne?: string
          gallery_urls?: string[]
          id?: string
          image_url?: string
          name: string
          name_ne: string
          price?: number | null
          published?: boolean
          slug: string
          specifications?: NonNullable<Json>
          specifications_ne?: NonNullable<Json>
          stock?: number
        }
        Update: {
          category_id?: string | null
          created_at?: string
          description?: string
          description_ne?: string
          gallery_urls?: string[]
          id?: string
          image_url?: string
          name?: string
          name_ne?: string
          price?: number | null
          published?: boolean
          slug?: string
          specifications?: NonNullable<Json>
          specifications_ne?: NonNullable<Json>
          stock?: number
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          active: boolean
          display_name: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          display_name?: string
          id: string
          name?: string
        }
        Update: {
          active?: boolean
          display_name?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      services: {
        Row: {
          description: string
          description_ne: string
          id: string
          name: string
          name_ne: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          description: string
          description_ne: string
          id?: string
          name: string
          name_ne: string
          slug: string
          sort_order?: number
        }
        Update: {
          description?: string
          description_ne?: string
          id?: string
          name?: string
          name_ne?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      site_content: {
        Row: {
          body: string
          body_ne: string
          id: string
          slug: string
          title: string
          title_ne: string
        }
        ComputedFields: never
        Insert: {
          body: string
          body_ne: string
          id?: string
          slug: string
          title: string
          title_ne: string
        }
        Update: {
          body?: string
          body_ne?: string
          id?: string
          slug?: string
          title?: string
          title_ne?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          permissions: string[]
          role: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          permissions?: string[]
          role?: string
          user_id: string
        }
        Update: {
          id?: string
          permissions?: string[]
          role?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_manage: { Args: { area: string }; Returns: boolean }
      search_catalog: {
        Args: {
          category_slug?: string
          in_stock?: boolean
          sort_by?: string
          term?: string
        }
        Returns: {
          category_id: string | null
          created_at: string
          description: string
          description_ne: string
          gallery_urls: string[]
          id: string
          image_url: string
          name: string
          name_ne: string
          price: number | null
          published: boolean
          slug: string
          specifications: NonNullable<Json>
          specifications_ne: NonNullable<Json>
          stock: number
        }[]
        SetofOptions: {
          from: "*"
          to: "products"
          isOneToOne: false
          isSetofReturn: true
        }
      }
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
