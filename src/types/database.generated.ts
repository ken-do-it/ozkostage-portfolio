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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      audition_applications: {
        Row: {
          admin_note: string | null
          attachment_url: string | null
          audition_id: string
          created_at: string | null
          id: string
          message: string | null
          portfolio_url: string | null
          status: string | null
          user_id: string
        }
        Insert: {
          admin_note?: string | null
          attachment_url?: string | null
          audition_id: string
          created_at?: string | null
          id?: string
          message?: string | null
          portfolio_url?: string | null
          status?: string | null
          user_id: string
        }
        Update: {
          admin_note?: string | null
          attachment_url?: string | null
          audition_id?: string
          created_at?: string | null
          id?: string
          message?: string | null
          portfolio_url?: string | null
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "audition_applications_audition_id_fkey"
            columns: ["audition_id"]
            isOneToOne: false
            referencedRelation: "auditions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audition_applications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audition_applications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      audition_comments: {
        Row: {
          audition_id: string
          content: string
          created_at: string | null
          id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          audition_id: string
          content: string
          created_at?: string | null
          id?: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          audition_id?: string
          content?: string
          created_at?: string | null
          id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "audition_comments_audition_id_fkey"
            columns: ["audition_id"]
            isOneToOne: false
            referencedRelation: "auditions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audition_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "audition_comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      auditions: {
        Row: {
          age_max: number | null
          age_min: number | null
          audition_date: string | null
          company_id: string
          contact_info: string | null
          created_at: string | null
          deadline: string | null
          description: string
          id: string
          is_published: boolean | null
          location: string | null
          location_detail: string | null
          pay_info: string | null
          production_id: string | null
          requirements: string | null
          schedule_note: string | null
          status: string | null
          title: string
          type: string
          updated_at: string | null
        }
        Insert: {
          age_max?: number | null
          age_min?: number | null
          audition_date?: string | null
          company_id: string
          contact_info?: string | null
          created_at?: string | null
          deadline?: string | null
          description: string
          id?: string
          is_published?: boolean | null
          location?: string | null
          location_detail?: string | null
          pay_info?: string | null
          production_id?: string | null
          requirements?: string | null
          schedule_note?: string | null
          status?: string | null
          title: string
          type: string
          updated_at?: string | null
        }
        Update: {
          age_max?: number | null
          age_min?: number | null
          audition_date?: string | null
          company_id?: string
          contact_info?: string | null
          created_at?: string | null
          deadline?: string | null
          description?: string
          id?: string
          is_published?: boolean | null
          location?: string | null
          location_detail?: string | null
          pay_info?: string | null
          production_id?: string | null
          requirements?: string | null
          schedule_note?: string | null
          status?: string | null
          title?: string
          type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "auditions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "auditions_production_id_fkey"
            columns: ["production_id"]
            isOneToOne: false
            referencedRelation: "productions"
            referencedColumns: ["id"]
          },
        ]
      }
      bookmarks: {
        Row: {
          created_at: string | null
          id: string
          production_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          production_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          production_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookmarks_production_id_fkey"
            columns: ["production_id"]
            isOneToOne: false
            referencedRelation: "productions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookmarks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookmarks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      cities: {
        Row: {
          created_at: string | null
          id: string
          name: string
          slug: string
          state: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          name: string
          slug: string
          state?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string
          slug?: string
          state?: string | null
        }
        Relationships: []
      }
      companies: {
        Row: {
          banner_url: string | null
          city: string | null
          contact_email: string | null
          contact_phone: string | null
          created_at: string | null
          description: string | null
          facebook_url: string | null
          founded_year: number | null
          id: string
          instagram_url: string | null
          is_active: boolean | null
          logo_url: string | null
          name: string
          slug: string
          updated_at: string | null
          website_url: string | null
        }
        Insert: {
          banner_url?: string | null
          city?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string | null
          description?: string | null
          facebook_url?: string | null
          founded_year?: number | null
          id?: string
          instagram_url?: string | null
          is_active?: boolean | null
          logo_url?: string | null
          name: string
          slug: string
          updated_at?: string | null
          website_url?: string | null
        }
        Update: {
          banner_url?: string | null
          city?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string | null
          description?: string | null
          facebook_url?: string | null
          founded_year?: number | null
          id?: string
          instagram_url?: string | null
          is_active?: boolean | null
          logo_url?: string | null
          name?: string
          slug?: string
          updated_at?: string | null
          website_url?: string | null
        }
        Relationships: []
      }
      company_applications: {
        Row: {
          company_id: string
          created_at: string | null
          id: string
          message: string | null
          status: string | null
          user_id: string
        }
        Insert: {
          company_id: string
          created_at?: string | null
          id?: string
          message?: string | null
          status?: string | null
          user_id: string
        }
        Update: {
          company_id?: string
          created_at?: string | null
          id?: string
          message?: string | null
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_applications_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          capacity: number | null
          company_id: string | null
          created_at: string
          description: string | null
          event_date: string
          event_end_time: string | null
          event_time: string | null
          fee: string | null
          host_name: string | null
          id: string
          image_url: string | null
          is_published: boolean
          location: string | null
          registration_url: string | null
          title: string
          updated_at: string
          venue: string | null
          venue_address: string | null
        }
        Insert: {
          capacity?: number | null
          company_id?: string | null
          created_at?: string
          description?: string | null
          event_date: string
          event_end_time?: string | null
          event_time?: string | null
          fee?: string | null
          host_name?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          location?: string | null
          registration_url?: string | null
          title: string
          updated_at?: string
          venue?: string | null
          venue_address?: string | null
        }
        Update: {
          capacity?: number | null
          company_id?: string | null
          created_at?: string
          description?: string | null
          event_date?: string
          event_end_time?: string | null
          event_time?: string | null
          fee?: string | null
          host_name?: string | null
          id?: string
          image_url?: string | null
          is_published?: boolean
          location?: string | null
          registration_url?: string | null
          title?: string
          updated_at?: string
          venue?: string | null
          venue_address?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "events_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      link_clicks: {
        Row: {
          click_type: string
          clicked_at: string
          id: string
          network_hash: string | null
          production_id: string
          visitor_hash: string | null
        }
        Insert: {
          click_type?: string
          clicked_at?: string
          id?: string
          network_hash?: string | null
          production_id: string
          visitor_hash?: string | null
        }
        Update: {
          click_type?: string
          clicked_at?: string
          id?: string
          network_hash?: string | null
          production_id?: string
          visitor_hash?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "link_clicks_production_id_fkey"
            columns: ["production_id"]
            isOneToOne: false
            referencedRelation: "productions"
            referencedColumns: ["id"]
          },
        ]
      }
      notices: {
        Row: {
          author_id: string
          company_id: string
          content: string
          created_at: string | null
          id: string
          image_url: string | null
          is_pinned: boolean | null
          title: string
          updated_at: string | null
          view_count: number | null
        }
        Insert: {
          author_id: string
          company_id: string
          content: string
          created_at?: string | null
          id?: string
          image_url?: string | null
          is_pinned?: boolean | null
          title: string
          updated_at?: string | null
          view_count?: number | null
        }
        Update: {
          author_id?: string
          company_id?: string
          content?: string
          created_at?: string | null
          id?: string
          image_url?: string | null
          is_pinned?: boolean | null
          title?: string
          updated_at?: string | null
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "notices_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "user_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notices_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notices_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          created_at: string | null
          id: string
          is_read: boolean | null
          metadata: Json | null
          title: string
          type: string
          user_id: string | null
        }
        Insert: {
          body: string
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          metadata?: Json | null
          title: string
          type: string
          user_id?: string | null
        }
        Update: {
          body?: string
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          metadata?: Json | null
          title?: string
          type?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      performance_schedules: {
        Row: {
          created_at: string | null
          id: string
          notes: string | null
          production_id: string
          show_date: string
          show_end_time: string | null
          show_number: number | null
          show_time: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          notes?: string | null
          production_id: string
          show_date: string
          show_end_time?: string | null
          show_number?: number | null
          show_time?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          notes?: string | null
          production_id?: string
          show_date?: string
          show_end_time?: string | null
          show_number?: number | null
          show_time?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "performance_schedules_production_id_fkey"
            columns: ["production_id"]
            isOneToOne: false
            referencedRelation: "productions"
            referencedColumns: ["id"]
          },
        ]
      }
      performances: {
        Row: {
          created_at: string | null
          end_time: string | null
          id: string
          is_cancelled: boolean | null
          note: string | null
          performance_date: string
          production_id: string
          start_time: string
        }
        Insert: {
          created_at?: string | null
          end_time?: string | null
          id?: string
          is_cancelled?: boolean | null
          note?: string | null
          performance_date: string
          production_id: string
          start_time: string
        }
        Update: {
          created_at?: string | null
          end_time?: string | null
          id?: string
          is_cancelled?: boolean | null
          note?: string | null
          performance_date?: string
          production_id?: string
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "performances_production_id_fkey"
            columns: ["production_id"]
            isOneToOne: false
            referencedRelation: "productions"
            referencedColumns: ["id"]
          },
        ]
      }
      post_comments: {
        Row: {
          author_id: string
          content: string
          created_at: string
          id: string
          is_deleted: boolean
          parent_id: string | null
          post_id: string
        }
        Insert: {
          author_id: string
          content: string
          created_at?: string
          id?: string
          is_deleted?: boolean
          parent_id?: string | null
          post_id: string
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string
          id?: string
          is_deleted?: boolean
          parent_id?: string | null
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "user_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_comments_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "post_comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_likes: {
        Row: {
          created_at: string
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          author_id: string
          category: string
          content: string
          created_at: string
          external_url: string | null
          fee_text: string | null
          id: string
          image_urls: string[] | null
          is_deleted: boolean
          is_pinned: boolean
          location: string | null
          schedule_text: string | null
          time_text: string | null
          title: string
          updated_at: string
          view_count: number
        }
        Insert: {
          author_id: string
          category: string
          content: string
          created_at?: string
          external_url?: string | null
          fee_text?: string | null
          id?: string
          image_urls?: string[] | null
          is_deleted?: boolean
          is_pinned?: boolean
          location?: string | null
          schedule_text?: string | null
          time_text?: string | null
          title: string
          updated_at?: string
          view_count?: number
        }
        Update: {
          author_id?: string
          category?: string
          content?: string
          created_at?: string
          external_url?: string | null
          fee_text?: string | null
          id?: string
          image_urls?: string[] | null
          is_deleted?: boolean
          is_pinned?: boolean
          location?: string | null
          schedule_text?: string | null
          time_text?: string | null
          title?: string
          updated_at?: string
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "user_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      production_members: {
        Row: {
          character_name: string | null
          created_at: string | null
          display_order: number | null
          id: string
          member_type: string
          production_id: string
          role_in_production: string
          user_id: string
        }
        Insert: {
          character_name?: string | null
          created_at?: string | null
          display_order?: number | null
          id?: string
          member_type: string
          production_id: string
          role_in_production: string
          user_id: string
        }
        Update: {
          character_name?: string | null
          created_at?: string | null
          display_order?: number | null
          id?: string
          member_type?: string
          production_id?: string
          role_in_production?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "production_members_production_id_fkey"
            columns: ["production_id"]
            isOneToOne: false
            referencedRelation: "productions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "production_members_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      productions: {
        Row: {
          company_id: string
          created_at: string | null
          description: string | null
          duration_minutes: number | null
          early_bird_deadline: string | null
          early_bird_price: string | null
          genre: string | null
          id: string
          is_published: boolean | null
          pamphlet_url: string | null
          performance_end: string | null
          performance_start: string | null
          poster_url: string | null
          promo_video_urls: string[] | null
          slug: string
          status: string | null
          student_price: string | null
          thumbnail_url: string | null
          ticket_price: string | null
          ticket_price_on_link: boolean
          ticket_qr_url: string | null
          ticket_url: string | null
          title: string
          updated_at: string | null
          venue: string | null
          venue_address: string | null
          view_count: number | null
        }
        Insert: {
          company_id: string
          created_at?: string | null
          description?: string | null
          duration_minutes?: number | null
          early_bird_deadline?: string | null
          early_bird_price?: string | null
          genre?: string | null
          id?: string
          is_published?: boolean | null
          pamphlet_url?: string | null
          performance_end?: string | null
          performance_start?: string | null
          poster_url?: string | null
          promo_video_urls?: string[] | null
          slug: string
          status?: string | null
          student_price?: string | null
          thumbnail_url?: string | null
          ticket_price?: string | null
          ticket_price_on_link?: boolean
          ticket_qr_url?: string | null
          ticket_url?: string | null
          title: string
          updated_at?: string | null
          venue?: string | null
          venue_address?: string | null
          view_count?: number | null
        }
        Update: {
          company_id?: string
          created_at?: string | null
          description?: string | null
          duration_minutes?: number | null
          early_bird_deadline?: string | null
          early_bird_price?: string | null
          genre?: string | null
          id?: string
          is_published?: boolean | null
          pamphlet_url?: string | null
          performance_end?: string | null
          performance_start?: string | null
          poster_url?: string | null
          promo_video_urls?: string[] | null
          slug?: string
          status?: string | null
          student_price?: string | null
          thumbnail_url?: string | null
          ticket_price?: string | null
          ticket_price_on_link?: boolean
          ticket_qr_url?: string | null
          ticket_url?: string | null
          title?: string
          updated_at?: string | null
          venue?: string | null
          venue_address?: string | null
          view_count?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "productions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          content: string | null
          created_at: string | null
          id: string
          is_deleted: boolean | null
          is_spoiler: boolean | null
          production_id: string
          rating: number
          updated_at: string | null
          user_id: string
        }
        Insert: {
          content?: string | null
          created_at?: string | null
          id?: string
          is_deleted?: boolean | null
          is_spoiler?: boolean | null
          production_id: string
          rating: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          content?: string | null
          created_at?: string | null
          id?: string
          is_deleted?: boolean | null
          is_spoiler?: boolean | null
          production_id?: string
          rating?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reviews_production_id_fkey"
            columns: ["production_id"]
            isOneToOne: false
            referencedRelation: "productions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "user_contacts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          bio: string | null
          company_id: string | null
          created_at: string | null
          email: string
          id: string
          instagram_url: string | null
          is_artist_public: boolean | null
          name: string
          phone: string | null
          portfolio_urls: Json | null
          profile_image_url: string | null
          role: string
          specialty: string[] | null
          updated_at: string | null
          website_url: string | null
        }
        Insert: {
          bio?: string | null
          company_id?: string | null
          created_at?: string | null
          email: string
          id: string
          instagram_url?: string | null
          is_artist_public?: boolean | null
          name: string
          phone?: string | null
          portfolio_urls?: Json | null
          profile_image_url?: string | null
          role?: string
          specialty?: string[] | null
          updated_at?: string | null
          website_url?: string | null
        }
        Update: {
          bio?: string | null
          company_id?: string | null
          created_at?: string | null
          email?: string
          id?: string
          instagram_url?: string | null
          is_artist_public?: boolean | null
          name?: string
          phone?: string | null
          portfolio_urls?: Json | null
          profile_image_url?: string | null
          role?: string
          specialty?: string[] | null
          updated_at?: string | null
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "users_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      user_contacts: {
        Row: {
          email: string | null
          id: string | null
          phone: string | null
        }
        Insert: {
          email?: string | null
          id?: string | null
          phone?: string | null
        }
        Update: {
          email?: string | null
          id?: string | null
          phone?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      increment_post_view: { Args: { post_id: string }; Returns: undefined }
      is_super_admin: { Args: never; Returns: boolean }
      process_company_application: {
        Args: { p_action: string; p_actor_id: string; p_application_id: string }
        Returns: string
      }
      record_ticket_click: {
        Args: {
          p_network_hash?: string
          p_production_id: string
          p_visitor_hash: string
        }
        Returns: string
      }
      search_member_candidates: {
        Args: { p_query: string }
        Returns: {
          id: string
          name: string
          profile_image_url: string
        }[]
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
