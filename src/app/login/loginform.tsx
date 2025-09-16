'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase/client'

export default function TeacherDashboard() {
  const router = useRouter()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [user, setUser] = useState<any>(null)
  const [classrooms, setClassrooms] = useState<any[]>([])
  const [selectedClassroom, setSelectedClassroom] = useState('')
  const [progress, setProgress] = useState<any[]>([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [newProgress, setNewProgress] = useState({
    student_id: '',
    subject: '',
    assignment_name: '',
    score: 0,
  })

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
        error,
      } = await supabase.auth.getUser()
      if (error) {
        setError(error.message)
      } else {
        setUser(user)
      }
    }
    getUser()
  }, [])

  useEffect(() => {
    if (!user) return
    const fetchClassrooms = async () => {
      setLoading(true)
      const { data, error } = await supabase
        .from('classrooms')
        .select('id, name, student_classrooms ( student_id, users ( email ) )')
        .eq('teacher_id', user.id)

      if (error) {
        console.error(error)
        setError(error.message)
      } else {
        setClassrooms(data || [])
      }
      setLoading(false)
    }
    fetchClassrooms()
  }, [user])

  const fetchProgress = async () => {
    if (!selectedClassroom) return
    setLoading(true)
    const { data, error } = await supabase
      .from('progress')
      .select('id, subject, assignment_name, score, completed_at, users ( email )')
      .eq('classroom_id', selectedClassroom)

    if (error) {
      console.error(error)
      setError(error.message)
    } else {
      setProgress(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchProgress()
  }, [selectedClassroom])

  const handleAddProgress = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedClassroom || !user) return

    const { error } = await supabase.from('progress').insert({
      student_id: newProgress.student_id,
      classroom_id: selectedClassroom,
      subject: newProgress.subject,
      assignment_name: newProgress.assignment_name,
      score: newProgress.score,
      school_id: user?.user_metadata?.school_id, 
    })

    if (error) {
      console.error('Error adding progress:', error)
      alert('Error adding progress')
    } else {
      setShowAddForm(false)
      setNewProgress({
        student_id: '',
        subject: '',
        assignment_name: '',
        score: 0,
      })
      fetchProgress()
    }
  }

  const handleDeleteProgress = async (id: string) => {
    if (!confirm('Are you sure you want to delete this progress record?')) return

    const { error } = await supabase.from('progress').delete().eq('id', id)

    if (error) {
      console.error('Error deleting progress:', error)
      alert('Error deleting progress')
    } else {
      fetchProgress()
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const selectedClassroomData = classrooms.find((c) => c.id === selectedClassroom)

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold">Teacher Portal</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/dashboard" className="text-gray-700 hover:text-gray-900">
                Dashboard
              </Link>
              {user && (
                <span className="text-sm text-gray-700">
                  {user.email} ({user.role ?? 'teacher'})
                </span>
              )}
              <button
                onClick={handleLogout}
                className="bg-red-600 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-red-700"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Manage Student Progress</h2>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Classroom:
            </label>
            <select
              value={selectedClassroom}
              onChange={(e) => setSelectedClassroom(e.target.value)}
              className="block w-full max-w-xs rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
            >
              <option value="">Choose a classroom...</option>
              {classrooms.map((classroom) => (
                <option key={classroom.id} value={classroom.id}>
                  {classroom.name} ({classroom.student_classrooms.length} students)
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedClassroom && (
          <>
            <div className="mb-6 flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">
                Progress for {selectedClassroomData?.name}
              </h3>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700"
              >
                {showAddForm ? 'Cancel' : 'Add Progress'}
              </button>
            </div>

            {showAddForm && (
              <form onSubmit={handleAddProgress} className="bg-white shadow rounded-lg p-6 mb-6 space-y-4">
                <select
                  value={newProgress.student_id}
                  onChange={(e) => setNewProgress({ ...newProgress, student_id: e.target.value })}
                  required
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                >
                  <option value="">Select student...</option>
                  {selectedClassroomData?.student_classrooms.map((sc: any) => (
                    <option key={sc.student_id} value={sc.student_id}>
                      {sc.users.email}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  placeholder="Subject"
                  value={newProgress.subject}
                  onChange={(e) => setNewProgress({ ...newProgress, subject: e.target.value })}
                  required
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />

                <input
                  type="text"
                  placeholder="Assignment Name"
                  value={newProgress.assignment_name}
                  onChange={(e) => setNewProgress({ ...newProgress, assignment_name: e.target.value })}
                  required
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />

                <input
                  type="number"
                  min="0"
                  max="100"
                  value={newProgress.score}
                  onChange={(e) => setNewProgress({ ...newProgress, score: parseInt(e.target.value) })}
                  required
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                />

                <button
                  type="submit"
                  className="bg-green-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-green-700"
                >
                  Add Progress Record
                </button>
              </form>
            )}

            <div className="bg-white shadow overflow-hidden sm:rounded-md">
              {loading ? (
                <div className="text-center py-8">Loading...</div>
              ) : progress.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No progress records found for this classroom
                </div>
              ) : (
                <ul className="divide-y divide-gray-200">
                  {progress.map((record) => (
                    <li key={record.id} className="px-6 py-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{record.assignment_name}</p>
                          <p className="text-sm text-gray-500">
                            {record.subject} • {record.users?.email}
                          </p>
                          <p className="text-xs text-gray-400">
                            {new Date(record.completed_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="text-right">
                            <p className="text-lg font-semibold text-indigo-600">{record.score}%</p>
                          </div>
                          <button
                            onClick={() => handleDeleteProgress(record.id)}
                            className="text-red-600 hover:text-red-800 text-sm font-medium"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  )
}
