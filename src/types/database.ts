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
      users: {
        Row: {
          id: string
          email: string
          full_name: string | null
          avatar_url: string | null
          bio: string | null
          languages: string[] | null
          city: string | null
          country: string | null
          verification_level: number
          phone: string | null
          phone_verified: boolean
          identity_verified: boolean
          points_balance: number
          plan: 'free' | 'basic' | 'premium' | 'family'
          plan_expires_at: string | null
          stripe_customer_id: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          languages?: string[] | null
          city?: string | null
          country?: string | null
          verification_level?: number
          phone?: string | null
          phone_verified?: boolean
          identity_verified?: boolean
          points_balance?: number
          plan?: 'free' | 'basic' | 'premium' | 'family'
          plan_expires_at?: string | null
          stripe_customer_id?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          languages?: string[] | null
          city?: string | null
          country?: string | null
          verification_level?: number
          phone?: string | null
          phone_verified?: boolean
          identity_verified?: boolean
          points_balance?: number
          plan?: 'free' | 'basic' | 'premium' | 'family'
          plan_expires_at?: string | null
          stripe_customer_id?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      properties: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string
          type: 'apartment' | 'house' | 'villa' | 'cabin' | 'loft' | 'studio'
          address: string
          city: string
          country: string
          lat: number | null
          lng: number | null
          max_guests: number
          bedrooms: number
          bathrooms: number
          amenities: string[]
          rules: string[]
          photos: string[]
          is_active: boolean
          is_verified: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description: string
          type: 'apartment' | 'house' | 'villa' | 'cabin' | 'loft' | 'studio'
          address: string
          city: string
          country: string
          lat?: number | null
          lng?: number | null
          max_guests: number
          bedrooms: number
          bathrooms: number
          amenities?: string[]
          rules?: string[]
          photos?: string[]
          is_active?: boolean
          is_verified?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string
          type?: 'apartment' | 'house' | 'villa' | 'cabin' | 'loft' | 'studio'
          address?: string
          city?: string
          country?: string
          lat?: number | null
          lng?: number | null
          max_guests?: number
          bedrooms?: number
          bathrooms?: number
          amenities?: string[]
          rules?: string[]
          photos?: string[]
          is_active?: boolean
          is_verified?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      availability: {
        Row: {
          id: string
          property_id: string
          date: string
          status: 'available' | 'blocked' | 'swapped'
          created_at: string
        }
        Insert: {
          id?: string
          property_id: string
          date: string
          status?: 'available' | 'blocked' | 'swapped'
          created_at?: string
        }
        Update: {
          id?: string
          property_id?: string
          date?: string
          status?: 'available' | 'blocked' | 'swapped'
          created_at?: string
        }
      }
      swap_requests: {
        Row: {
          id: string
          requester_id: string
          requester_property_id: string | null
          host_id: string
          host_property_id: string
          start_date: string
          end_date: string
          nights: number
          type: 'simultaneous' | 'points'
          status: 'pending' | 'accepted' | 'rejected' | 'counter' | 'confirmed' | 'active' | 'completed' | 'cancelled'
          message: string
          counter_message: string | null
          points_used: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          requester_id: string
          requester_property_id?: string | null
          host_id: string
          host_property_id: string
          start_date: string
          end_date: string
          nights: number
          type?: 'simultaneous' | 'points'
          status?: 'pending' | 'accepted' | 'rejected' | 'counter' | 'confirmed' | 'active' | 'completed' | 'cancelled'
          message: string
          counter_message?: string | null
          points_used?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          requester_id?: string
          requester_property_id?: string | null
          host_id?: string
          host_property_id?: string
          start_date?: string
          end_date?: string
          nights?: number
          type?: 'simultaneous' | 'points'
          status?: 'pending' | 'accepted' | 'rejected' | 'counter' | 'confirmed' | 'active' | 'completed' | 'cancelled'
          message?: string
          counter_message?: string | null
          points_used?: number
          created_at?: string
          updated_at?: string
        }
      }
      messages: {
        Row: {
          id: string
          swap_request_id: string
          sender_id: string
          content: string
          media_url: string | null
          read_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          swap_request_id: string
          sender_id: string
          content: string
          media_url?: string | null
          read_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          swap_request_id?: string
          sender_id?: string
          content?: string
          media_url?: string | null
          read_at?: string | null
          created_at?: string
        }
      }
      reviews: {
        Row: {
          id: string
          swap_request_id: string
          reviewer_id: string
          reviewee_id: string
          cleanliness: number | null
          accuracy: number | null
          communication: number | null
          location: number | null
          overall: number | null
          comment: string
          is_published: boolean
          created_at: string
        }
        Insert: {
          id?: string
          swap_request_id: string
          reviewer_id: string
          reviewee_id: string
          cleanliness?: number | null
          accuracy?: number | null
          communication?: number | null
          location?: number | null
          overall?: number | null
          comment: string
          is_published?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          swap_request_id?: string
          reviewer_id?: string
          reviewee_id?: string
          cleanliness?: number | null
          accuracy?: number | null
          communication?: number | null
          location?: number | null
          overall?: number | null
          comment?: string
          is_published?: boolean
          created_at?: string
        }
      }
      points_transactions: {
        Row: {
          id: string
          user_id: string
          amount: number
          type: 'earned' | 'spent' | 'expired'
          swap_request_id: string | null
          description: string | null
          expires_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          amount: number
          type: 'earned' | 'spent' | 'expired'
          swap_request_id?: string | null
          description?: string | null
          expires_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          amount?: number
          type?: 'earned' | 'spent' | 'expired'
          swap_request_id?: string | null
          description?: string | null
          expires_at?: string | null
          created_at?: string
        }
      }
      reports: {
        Row: {
          id: string
          reporter_id: string
          reported_user_id: string | null
          reported_property_id: string | null
          reason: string
          description: string | null
          status: 'open' | 'reviewing' | 'resolved'
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          reporter_id: string
          reported_user_id?: string | null
          reported_property_id?: string | null
          reason: string
          description?: string | null
          status?: 'open' | 'reviewing' | 'resolved'
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          reporter_id?: string
          reported_user_id?: string | null
          reported_property_id?: string | null
          reason?: string
          description?: string | null
          status?: 'open' | 'reviewing' | 'resolved'
          created_at?: string
          updated_at?: string
        }
      }
      favorites: {
        Row: {
          id: string
          user_id: string
          property_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          property_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          property_id?: string
          created_at?: string
        }
      }
    }
  }
}
