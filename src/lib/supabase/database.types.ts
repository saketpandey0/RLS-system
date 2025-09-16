export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          role: 'student' | 'teacher' | 'head_teacher'
          school_id: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          role?: 'student' | 'teacher' | 'head_teacher'
          school_id: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          role?: 'student' | 'teacher' | 'head_teacher'
          school_id?: string
          created_at?: string
          updated_at?: string
        }
      }
      schools: {
        Row: {
          id: string
          name: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          created_at?: string
        }
      }
      classrooms: {
        Row: {
          id: string
          name: string
          school_id: string
          teacher_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          school_id: string
          teacher_id?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          school_id?: string
          teacher_id?: string | null
          created_at?: string
        }
      }
      student_classrooms: {
        Row: {
          id: string
          student_id: string
          classroom_id: string
          school_id: string
          enrolled_at: string
        }
        Insert: {
          id?: string
          student_id: string
          classroom_id: string
          school_id: string
          enrolled_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          classroom_id?: string
          school_id?: string
          enrolled_at?: string
        }
      }
      progress: {
        Row: {
          id: string
          student_id: string
          classroom_id: string
          school_id: string
          subject: string
          score: number
          assignment_name: string
          completed_at: string
          created_at: string
        }
        Insert: {
          id?: string
          student_id: string
          classroom_id: string
          school_id: string
          subject: string
          score: number
          assignment_name: string
          completed_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          student_id?: string
          classroom_id?: string
          school_id?: string
          subject?: string
          score?: number
          assignment_name?: string
          completed_at?: string
          created_at?: string
        }
      }
    }
  }
}