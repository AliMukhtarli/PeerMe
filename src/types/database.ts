export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type PresenceStatus = 'studying' | 'need_help' | 'available_for_help' | 'open_to_collaborate';
export type ConversationType = 'direct' | 'group';
export type StudySessionStatus = 'scheduled' | 'active' | 'completed' | 'cancelled';

export type Database = {
  public: {
    Tables: {
      education_programs: {
        Row: {
          id: string;
          slug: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['education_programs']['Insert']>;
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          first_name: string;
          last_name: string;
          education_program_id: string;
          bio: string | null;
          skills: string[];
          avatar_path: string | null;
          profile_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          first_name: string;
          last_name: string;
          education_program_id: string;
          bio?: string | null;
          skills?: string[];
          avatar_path?: string | null;
          profile_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
        Relationships: [];
      };
      campus_presence: {
        Row: {
          id: string;
          user_id: string;
          is_on_campus: boolean;
          availability_status: PresenceStatus;
          seat_id: string | null;
          checked_in_at: string | null;
          checked_out_at: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          is_on_campus?: boolean;
          availability_status?: PresenceStatus;
          seat_id?: string | null;
          checked_in_at?: string | null;
          checked_out_at?: string | null;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['campus_presence']['Insert']>;
        Relationships: [];
      };
      campus_seats: {
        Row: {
          id: string;
          layout_id: string;
          label: string;
          x: number;
          y: number;
          width: number;
          height: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          layout_id: string;
          label: string;
          x: number;
          y: number;
          width: number;
          height: number;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['campus_seats']['Insert']>;
        Relationships: [];
      };
      conversations: {
        Row: {
          id: string;
          type: ConversationType;
          title: string | null;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          type: ConversationType;
          title?: string | null;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['conversations']['Insert']>;
        Relationships: [];
      };
      conversation_members: {
        Row: {
          conversation_id: string;
          user_id: string;
          last_read_at: string | null;
          joined_at: string;
        };
        Insert: {
          conversation_id: string;
          user_id: string;
          last_read_at?: string | null;
          joined_at?: string;
        };
        Update: Partial<Database['public']['Tables']['conversation_members']['Insert']>;
        Relationships: [];
      };
      messages: {
        Row: {
          id: string;
          conversation_id: string;
          sender_id: string;
          body: string | null;
          attachment_path: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          sender_id: string;
          body?: string | null;
          attachment_path?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['messages']['Insert']>;
        Relationships: [];
      };
      study_sessions: {
        Row: {
          id: string;
          host_id: string;
          title: string;
          topic: string;
          location_label: string | null;
          starts_at: string;
          status: StudySessionStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          host_id: string;
          title: string;
          topic: string;
          location_label?: string | null;
          starts_at: string;
          status?: StudySessionStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['study_sessions']['Insert']>;
        Relationships: [];
      };
      study_session_members: {
        Row: {
          session_id: string;
          user_id: string;
          joined_at: string;
        };
        Insert: {
          session_id: string;
          user_id: string;
          joined_at?: string;
        };
        Update: Partial<Database['public']['Tables']['study_session_members']['Insert']>;
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          type: string;
          title: string;
          body: string;
          read_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          type: string;
          title: string;
          body: string;
          read_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['notifications']['Insert']>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_or_create_direct_conversation: {
        Args: {
          peer_id: string;
        };
        Returns: string;
      };
    };
    Enums: {
      presence_status: PresenceStatus;
      conversation_type: ConversationType;
      study_session_status: StudySessionStatus;
    };
    CompositeTypes: Record<string, never>;
  };
};

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type EducationProgram = Database['public']['Tables']['education_programs']['Row'];
export type CampusPresence = Database['public']['Tables']['campus_presence']['Row'];
export type CampusSeat = Database['public']['Tables']['campus_seats']['Row'];
export type Conversation = Database['public']['Tables']['conversations']['Row'];
export type Message = Database['public']['Tables']['messages']['Row'];
export type StudySession = Database['public']['Tables']['study_sessions']['Row'];
export type AppNotification = Database['public']['Tables']['notifications']['Row'];
