export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      allies: {
        Row: {
          artist_id: string
          commission_pct: number
          contact: string | null
          created_at: string
          id: string
          is_active: boolean
          last_seen_at: string | null
          name: string
          notes: string | null
          token: string
          updated_at: string
          visit_count: number
        }
        Insert: {
          artist_id: string
          commission_pct?: number
          contact?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          last_seen_at?: string | null
          name: string
          notes?: string | null
          token: string
          updated_at?: string
          visit_count?: number
        }
        Update: {
          artist_id?: string
          commission_pct?: number
          contact?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          last_seen_at?: string | null
          name?: string
          notes?: string | null
          token?: string
          updated_at?: string
          visit_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "allies_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      ally_requests: {
        Row: {
          ally_id: string
          artist_id: string
          contact_phone: string | null
          created_at: string
          id: string
          items: string[]
          notes: string | null
          shipping_address: string
          status: string
        }
        Insert: {
          ally_id: string
          artist_id: string
          contact_phone?: string | null
          created_at?: string
          id?: string
          items: string[]
          notes?: string | null
          shipping_address: string
          status?: string
        }
        Update: {
          ally_id?: string
          artist_id?: string
          contact_phone?: string | null
          created_at?: string
          id?: string
          items?: string[]
          notes?: string | null
          shipping_address?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "ally_requests_ally_id_fkey"
            columns: ["ally_id"]
            isOneToOne: false
            referencedRelation: "allies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ally_requests_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      artists: {
        Row: {
          bio_en: string | null
          bio_es: string | null
          birth_date: string | null
          birth_place: string | null
          created_at: string
          custom_domain: string | null
          email: string
          id: string
          instagram: string | null
          legal_name: string | null
          name: string
          owner_user_id: string | null
          primary_color: string | null
          private_key_encrypted: string
          public_key: string
          signature_image_url: string | null
          slug: string
          tagline_en: string | null
          tagline_es: string | null
          updated_at: string
        }
        Insert: {
          bio_en?: string | null
          bio_es?: string | null
          birth_date?: string | null
          birth_place?: string | null
          created_at?: string
          custom_domain?: string | null
          email: string
          id?: string
          instagram?: string | null
          legal_name?: string | null
          name: string
          owner_user_id?: string | null
          primary_color?: string | null
          private_key_encrypted: string
          public_key: string
          signature_image_url?: string | null
          slug: string
          tagline_en?: string | null
          tagline_es?: string | null
          updated_at?: string
        }
        Update: {
          bio_en?: string | null
          bio_es?: string | null
          birth_date?: string | null
          birth_place?: string | null
          created_at?: string
          custom_domain?: string | null
          email?: string
          id?: string
          instagram?: string | null
          legal_name?: string | null
          name?: string
          owner_user_id?: string | null
          primary_color?: string | null
          private_key_encrypted?: string
          public_key?: string
          signature_image_url?: string | null
          slug?: string
          tagline_en?: string | null
          tagline_es?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      briefs: {
        Row: {
          answers: Json
          artist_id: string
          brand: string
          created_at: string
          email: string
          id: string
          name: string
          status: string
        }
        Insert: {
          answers: Json
          artist_id: string
          brand: string
          created_at?: string
          email: string
          id?: string
          name: string
          status?: string
        }
        Update: {
          answers?: Json
          artist_id?: string
          brand?: string
          created_at?: string
          email?: string
          id?: string
          name?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "briefs_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      collections: {
        Row: {
          artist_id: string
          cover_image_url: string | null
          created_at: string
          description_en: string | null
          description_es: string | null
          display_order: number
          id: string
          is_published: boolean
          name_en: string
          name_es: string
          slug: string
          updated_at: string
        }
        Insert: {
          artist_id: string
          cover_image_url?: string | null
          created_at?: string
          description_en?: string | null
          description_es?: string | null
          display_order?: number
          id?: string
          is_published?: boolean
          name_en: string
          name_es: string
          slug: string
          updated_at?: string
        }
        Update: {
          artist_id?: string
          cover_image_url?: string | null
          created_at?: string
          description_en?: string | null
          description_es?: string | null
          display_order?: number
          id?: string
          is_published?: boolean
          name_en?: string
          name_es?: string
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "collections_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          address: string | null
          artist_id: string
          city: string | null
          confirmation_email_body: string | null
          confirmation_email_subject: string | null
          country: string | null
          cover_image_url: string | null
          created_at: string
          current_reservations: number
          description_en: string | null
          description_es: string | null
          duration_minutes: number | null
          ends_at: string | null
          event_type: string
          id: string
          is_published: boolean
          max_capacity: number
          post_event_coupon_code: string | null
          post_event_coupon_discount: string | null
          post_event_email_body: string | null
          post_event_email_enabled: boolean
          post_event_email_subject: string | null
          price_usd: number
          requires_payment: boolean
          slug: string
          starts_at: string
          title_en: string | null
          title_es: string
          updated_at: string
          venue: string | null
          what_includes: string | null
          what_to_bring: string | null
        }
        Insert: {
          address?: string | null
          artist_id: string
          city?: string | null
          confirmation_email_body?: string | null
          confirmation_email_subject?: string | null
          country?: string | null
          cover_image_url?: string | null
          created_at?: string
          current_reservations?: number
          description_en?: string | null
          description_es?: string | null
          duration_minutes?: number | null
          ends_at?: string | null
          event_type?: string
          id?: string
          is_published?: boolean
          max_capacity: number
          post_event_coupon_code?: string | null
          post_event_coupon_discount?: string | null
          post_event_email_body?: string | null
          post_event_email_enabled?: boolean
          post_event_email_subject?: string | null
          price_usd?: number
          requires_payment?: boolean
          slug: string
          starts_at: string
          title_en?: string | null
          title_es: string
          updated_at?: string
          venue?: string | null
          what_includes?: string | null
          what_to_bring?: string | null
        }
        Update: {
          address?: string | null
          artist_id?: string
          city?: string | null
          confirmation_email_body?: string | null
          confirmation_email_subject?: string | null
          country?: string | null
          cover_image_url?: string | null
          created_at?: string
          current_reservations?: number
          description_en?: string | null
          description_es?: string | null
          duration_minutes?: number | null
          ends_at?: string | null
          event_type?: string
          id?: string
          is_published?: boolean
          max_capacity?: number
          post_event_coupon_code?: string | null
          post_event_coupon_discount?: string | null
          post_event_email_body?: string | null
          post_event_email_enabled?: boolean
          post_event_email_subject?: string | null
          price_usd?: number
          requires_payment?: boolean
          slug?: string
          starts_at?: string
          title_en?: string | null
          title_es?: string
          updated_at?: string
          venue?: string | null
          what_includes?: string | null
          what_to_bring?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "events_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      exhibitions: {
        Row: {
          artist_id: string
          city: string | null
          country: string | null
          created_at: string
          description_en: string | null
          description_es: string | null
          display_order: number
          end_date: string | null
          external_url: string | null
          id: string
          image_url: string | null
          is_featured: boolean
          partner: string | null
          start_date: string | null
          title: string
          type: string
          venue: string | null
        }
        Insert: {
          artist_id: string
          city?: string | null
          country?: string | null
          created_at?: string
          description_en?: string | null
          description_es?: string | null
          display_order?: number
          end_date?: string | null
          external_url?: string | null
          id?: string
          image_url?: string | null
          is_featured?: boolean
          partner?: string | null
          start_date?: string | null
          title: string
          type?: string
          venue?: string | null
        }
        Update: {
          artist_id?: string
          city?: string | null
          country?: string | null
          created_at?: string
          description_en?: string | null
          description_es?: string | null
          display_order?: number
          end_date?: string | null
          external_url?: string | null
          id?: string
          image_url?: string | null
          is_featured?: boolean
          partner?: string | null
          start_date?: string | null
          title?: string
          type?: string
          venue?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "exhibitions_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      inquiries: {
        Row: {
          artist_id: string
          created_at: string
          email: string
          id: string
          message: string | null
          name: string
          type: string
          work_id: string | null
        }
        Insert: {
          artist_id: string
          created_at?: string
          email: string
          id?: string
          message?: string | null
          name: string
          type?: string
          work_id?: string | null
        }
        Update: {
          artist_id?: string
          created_at?: string
          email?: string
          id?: string
          message?: string | null
          name?: string
          type?: string
          work_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "inquiries_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "inquiries_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "works"
            referencedColumns: ["id"]
          },
        ]
      }
      instagram_credentials: {
        Row: {
          access_token: string
          artist_id: string
          expires_at: string
          updated_at: string
        }
        Insert: {
          access_token: string
          artist_id: string
          expires_at: string
          updated_at?: string
        }
        Update: {
          access_token?: string
          artist_id?: string
          expires_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "instagram_credentials_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: true
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      newsletter_subscribers: {
        Row: {
          artist_id: string
          email: string
          id: string
          is_active: boolean
          locale: string | null
          name: string | null
          source: string | null
          subscribed_at: string
        }
        Insert: {
          artist_id: string
          email: string
          id?: string
          is_active?: boolean
          locale?: string | null
          name?: string | null
          source?: string | null
          subscribed_at?: string
        }
        Update: {
          artist_id?: string
          email?: string
          id?: string
          is_active?: boolean
          locale?: string | null
          name?: string | null
          source?: string | null
          subscribed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "newsletter_subscribers_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          amount_usd: number
          artist_id: string
          buyer_country: string | null
          buyer_email: string
          buyer_name: string
          buyer_phone: string | null
          certificate_delivered: boolean
          created_at: string
          id: string
          notes: string | null
          payment_provider: string | null
          payment_reference: string | null
          shipping_address: Json | null
          status: string
          updated_at: string
          work_id: string | null
        }
        Insert: {
          amount_usd: number
          artist_id: string
          buyer_country?: string | null
          buyer_email: string
          buyer_name: string
          buyer_phone?: string | null
          certificate_delivered?: boolean
          created_at?: string
          id?: string
          notes?: string | null
          payment_provider?: string | null
          payment_reference?: string | null
          shipping_address?: Json | null
          status?: string
          updated_at?: string
          work_id?: string | null
        }
        Update: {
          amount_usd?: number
          artist_id?: string
          buyer_country?: string | null
          buyer_email?: string
          buyer_name?: string
          buyer_phone?: string | null
          certificate_delivered?: boolean
          created_at?: string
          id?: string
          notes?: string | null
          payment_provider?: string | null
          payment_reference?: string | null
          shipping_address?: Json | null
          status?: string
          updated_at?: string
          work_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "works"
            referencedColumns: ["id"]
          },
        ]
      }
      owners: {
        Row: {
          country: string | null
          created_at: string
          email: string | null
          id: string
          is_anonymous: boolean
          name: string
        }
        Insert: {
          country?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_anonymous?: boolean
          name: string
        }
        Update: {
          country?: string | null
          created_at?: string
          email?: string | null
          id?: string
          is_anonymous?: boolean
          name?: string
        }
        Relationships: []
      }
      ownership_records: {
        Row: {
          acquired_at: string
          acquired_from: string | null
          acquired_via: string | null
          created_at: string
          id: string
          notes: string | null
          owner_id: string
          released_at: string | null
          signature: string | null
          work_id: string
        }
        Insert: {
          acquired_at: string
          acquired_from?: string | null
          acquired_via?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          owner_id: string
          released_at?: string | null
          signature?: string | null
          work_id: string
        }
        Update: {
          acquired_at?: string
          acquired_from?: string | null
          acquired_via?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          owner_id?: string
          released_at?: string | null
          signature?: string | null
          work_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ownership_records_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "owners"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ownership_records_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "works"
            referencedColumns: ["id"]
          },
        ]
      }
      pel_requests: {
        Row: {
          artist_id: string
          collection: string | null
          created_at: string
          email: string
          id: string
          lang: string | null
          name: string
          payload: Json
          phone: string | null
          piece: string | null
          status: string
        }
        Insert: {
          artist_id: string
          collection?: string | null
          created_at?: string
          email: string
          id?: string
          lang?: string | null
          name: string
          payload: Json
          phone?: string | null
          piece?: string | null
          status?: string
        }
        Update: {
          artist_id?: string
          collection?: string | null
          created_at?: string
          email?: string
          id?: string
          lang?: string | null
          name?: string
          payload?: Json
          phone?: string | null
          piece?: string | null
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "pel_requests_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      reservations: {
        Row: {
          attendees_count: number
          confirmation_email_sent_at: string | null
          created_at: string
          email: string
          event_id: string
          id: string
          message: string | null
          name: string
          payment_amount: number
          payment_reference: string | null
          payment_status: string
          phone: string | null
          post_event_email_sent_at: string | null
          reservation_code: string
          status: string
        }
        Insert: {
          attendees_count?: number
          confirmation_email_sent_at?: string | null
          created_at?: string
          email: string
          event_id: string
          id?: string
          message?: string | null
          name: string
          payment_amount?: number
          payment_reference?: string | null
          payment_status?: string
          phone?: string | null
          post_event_email_sent_at?: string | null
          reservation_code: string
          status?: string
        }
        Update: {
          attendees_count?: number
          confirmation_email_sent_at?: string | null
          created_at?: string
          email?: string
          event_id?: string
          id?: string
          message?: string | null
          name?: string
          payment_amount?: number
          payment_reference?: string | null
          payment_status?: string
          phone?: string | null
          post_event_email_sent_at?: string | null
          reservation_code?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "reservations_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      tokens: {
        Row: {
          artist_id: string
          chip_id: string | null
          created_at: string
          id: string
          is_active: boolean
          metadata: Json
          programmed_at: string | null
          sun_secret: string | null
          token_type: string
          uid: string
          work_id: string
        }
        Insert: {
          artist_id: string
          chip_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          metadata?: Json
          programmed_at?: string | null
          sun_secret?: string | null
          token_type: string
          uid: string
          work_id: string
        }
        Update: {
          artist_id?: string
          chip_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          metadata?: Json
          programmed_at?: string | null
          sun_secret?: string | null
          token_type?: string
          uid?: string
          work_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tokens_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tokens_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "works"
            referencedColumns: ["id"]
          },
        ]
      }
      verifications: {
        Row: {
          country: string | null
          id: string
          ip_hash: string | null
          is_valid: boolean
          notes: string | null
          token_id: string | null
          token_value: string | null
          user_agent: string | null
          verified_at: string
          work_id: string | null
        }
        Insert: {
          country?: string | null
          id?: string
          ip_hash?: string | null
          is_valid: boolean
          notes?: string | null
          token_id?: string | null
          token_value?: string | null
          user_agent?: string | null
          verified_at?: string
          work_id?: string | null
        }
        Update: {
          country?: string | null
          id?: string
          ip_hash?: string | null
          is_valid?: boolean
          notes?: string | null
          token_id?: string | null
          token_value?: string | null
          user_agent?: string | null
          verified_at?: string
          work_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "verifications_token_id_fkey"
            columns: ["token_id"]
            isOneToOne: false
            referencedRelation: "tokens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "verifications_work_id_fkey"
            columns: ["work_id"]
            isOneToOne: false
            referencedRelation: "works"
            referencedColumns: ["id"]
          },
        ]
      }
      works: {
        Row: {
          additional_images: Json
          artist_id: string
          certificate_hash: string | null
          certificate_payload: Json | null
          certificate_signature: string | null
          certified_at: string | null
          collection_id: string | null
          created_at: string
          depth_cm: number | null
          description_en: string | null
          description_es: string | null
          edition_number: number
          edition_total: number
          height_cm: number | null
          id: string
          inspiration: string | null
          is_certified: boolean
          is_for_sale: boolean
          is_published: boolean
          price_display: string
          price_usd: number | null
          primary_image_url: string
          registry_seq: number
          slug: string
          status: string
          stock: number
          technique: string | null
          title_en: string | null
          title_es: string
          updated_at: string
          width_cm: number | null
          year: number
        }
        Insert: {
          additional_images?: Json
          artist_id: string
          certificate_hash?: string | null
          certificate_payload?: Json | null
          certificate_signature?: string | null
          certified_at?: string | null
          collection_id?: string | null
          created_at?: string
          depth_cm?: number | null
          description_en?: string | null
          description_es?: string | null
          edition_number?: number
          edition_total?: number
          height_cm?: number | null
          id?: string
          inspiration?: string | null
          is_certified?: boolean
          is_for_sale?: boolean
          is_published?: boolean
          price_display?: string
          price_usd?: number | null
          primary_image_url: string
          registry_seq?: number
          slug: string
          status?: string
          stock?: number
          technique?: string | null
          title_en?: string | null
          title_es: string
          updated_at?: string
          width_cm?: number | null
          year: number
        }
        Update: {
          additional_images?: Json
          artist_id?: string
          certificate_hash?: string | null
          certificate_payload?: Json | null
          certificate_signature?: string | null
          certified_at?: string | null
          collection_id?: string | null
          created_at?: string
          depth_cm?: number | null
          description_en?: string | null
          description_es?: string | null
          edition_number?: number
          edition_total?: number
          height_cm?: number | null
          id?: string
          inspiration?: string | null
          is_certified?: boolean
          is_for_sale?: boolean
          is_published?: boolean
          price_display?: string
          price_usd?: number | null
          primary_image_url?: string
          registry_seq?: number
          slug?: string
          status?: string
          stock?: number
          technique?: string | null
          title_en?: string | null
          title_es?: string
          updated_at?: string
          width_cm?: number | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "works_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "works_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
        ]
      }
      experiences: {
        Row: {
          id: string
          artist_id: string
          slug: string
          title_es: string
          title_en: string | null
          description_es: string | null
          description_en: string | null
          cover_image_url: string | null
          duration_minutes: number
          price_usd: number
          max_capacity_per_slot: number
          requires_payment: boolean
          what_includes: string | null
          what_to_bring: string | null
          color: string
          is_published: boolean
          sort_order: number
          min_notice_minutes: number
          max_advance_days: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          artist_id: string
          slug: string
          title_es: string
          title_en?: string | null
          description_es?: string | null
          description_en?: string | null
          cover_image_url?: string | null
          duration_minutes?: number
          price_usd?: number
          max_capacity_per_slot?: number
          requires_payment?: boolean
          what_includes?: string | null
          what_to_bring?: string | null
          color?: string
          is_published?: boolean
          sort_order?: number
          min_notice_minutes?: number
          max_advance_days?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          artist_id?: string
          slug?: string
          title_es?: string
          title_en?: string | null
          description_es?: string | null
          description_en?: string | null
          cover_image_url?: string | null
          duration_minutes?: number
          price_usd?: number
          max_capacity_per_slot?: number
          requires_payment?: boolean
          what_includes?: string | null
          what_to_bring?: string | null
          color?: string
          is_published?: boolean
          sort_order?: number
          min_notice_minutes?: number
          max_advance_days?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      availability_rules: {
        Row: {
          id: string
          artist_id: string
          weekday: number
          start_time: string
          end_time: string
          timezone: string
          created_at: string
        }
        Insert: {
          id?: string
          artist_id: string
          weekday: number
          start_time: string
          end_time: string
          timezone?: string
          created_at?: string
        }
        Update: {
          id?: string
          artist_id?: string
          weekday?: number
          start_time?: string
          end_time?: string
          timezone?: string
          created_at?: string
        }
        Relationships: []
      }
      availability_blocks: {
        Row: {
          id: string
          artist_id: string
          starts_at: string
          ends_at: string
          reason: string | null
          created_at: string
        }
        Insert: {
          id?: string
          artist_id: string
          starts_at: string
          ends_at: string
          reason?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          artist_id?: string
          starts_at?: string
          ends_at?: string
          reason?: string | null
          created_at?: string
        }
        Relationships: []
      }
      bookings: {
        Row: {
          id: string
          artist_id: string
          experience_id: string
          code: string
          starts_at: string
          ends_at: string
          duration_minutes: number
          attendees: number
          name: string
          email: string
          phone: string | null
          message: string | null
          status: string
          price_total_usd: number
          payment_status: string
          confirmation_email_sent_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          artist_id: string
          experience_id: string
          code: string
          starts_at: string
          ends_at: string
          duration_minutes: number
          attendees?: number
          name: string
          email: string
          phone?: string | null
          message?: string | null
          status?: string
          price_total_usd?: number
          payment_status?: string
          confirmation_email_sent_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          artist_id?: string
          experience_id?: string
          code?: string
          starts_at?: string
          ends_at?: string
          duration_minutes?: number
          attendees?: number
          name?: string
          email?: string
          phone?: string | null
          message?: string | null
          status?: string
          price_total_usd?: number
          payment_status?: string
          confirmation_email_sent_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_booking: {
        Args: {
          p_experience_id: string
          p_starts_at: string
          p_attendees: number
          p_name: string
          p_email: string
          p_phone: string
          p_message: string
          p_code: string
        }
        Returns: {
          id: string
          artist_id: string
          experience_id: string
          code: string
          starts_at: string
          ends_at: string
          duration_minutes: number
          attendees: number
          name: string
          email: string
          phone: string | null
          message: string | null
          status: string
          price_total_usd: number
          payment_status: string
          confirmation_email_sent_at: string | null
          created_at: string
          updated_at: string
        }
      }
      create_reservation: {
        Args: {
          p_attendees: number
          p_code: string
          p_email: string
          p_event_id: string
          p_message: string
          p_name: string
          p_phone: string
        }
        Returns: {
          attendees_count: number
          confirmation_email_sent_at: string | null
          created_at: string
          email: string
          event_id: string
          id: string
          message: string | null
          name: string
          payment_amount: number
          payment_reference: string | null
          payment_status: string
          phone: string | null
          post_event_email_sent_at: string | null
          reservation_code: string
          status: string
        }
        SetofOptions: {
          from: "*"
          to: "reservations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      is_artist_owner: { Args: { target_artist_id: string }; Returns: boolean }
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

