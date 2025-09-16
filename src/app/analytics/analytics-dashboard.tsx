'use client'

import { supabase } from '@/lib/supabase/client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

type UserData = {
  id: string
  email: string
  role: 'student' | 'teacher' | 'head_teacher'
  school_id: string
}

type AnalyticsData = {
  _id: string
  school_id: string
  classroom_id: string
  classroom_name: string
  subject: string
  average_score: number
  total_assignments: number
  total_students: number
  calculated_at: string
  period: 'weekly' | 'monthly' | 'all_time'
}

export default function AnalyticsDashboard({ 
  user, 
  analyticsData 
}: { 
  user: UserData
  analyticsData: AnalyticsData[]
}) {
  const [selectedPeriod, setSelectedPeriod] = useState<'weekly' | 'monthly' | 'all_time'>('all_time')
  const [calculating, setCalculating] = useState(false)
  const router = useRouter()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  const triggerCalculation = async () => {
    setCalculating(true)
    try {
      const response = await fetch('/api/calculate-averages', {
        method: 'POST',
      })
      
      if (response.ok) {
        alert('Analytics calculation triggered successfully!')
        router.refresh()
      } else {
        alert('Error triggering calculation')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error triggering calculation')
    }
    setCalculating(false)
  }

  const filteredData = analyticsData.filter(item => item.period === selectedPeriod)

  const classroomGroups = filteredData.reduce((acc, item) => {
    const key = `${item.classroom_id}-${item.classroom_name}`
    if (!acc[key]) {
      acc[key] = {
        classroom_name: item.classroom_name,
        subjects: []
      }
    }
    acc[key].subjects.push(item)
    return acc
  }, {} as Record<string, { classroom_name: string, subjects: AnalyticsData[] }>)

  const overallAverage = filteredData.length > 0 
    ? filteredData.reduce((sum, item) => sum + item.average_score, 0) / filteredData.length 
    : 0

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 justify-between">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold">Analytics Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                href="/dashboard"
                className="text-gray-700 hover:text-gray-900"
              >
                Dashboard
              </Link>
              <Link
                href="/teacher"
                className="text-gray-700 hover:text-gray-900"
              >
                Teacher Portal
              </Link>
              <span className="text-sm text-gray-700">
                {user.email} ({user.role.replace('_', ' ')})
              </span>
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
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">
            Class Performance Analytics
          </h2>
          <button
            onClick={triggerCalculation}
            disabled={calculating}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
          >
            {calculating ? 'Calculating...' : 'Refresh Analytics'}
          </button>
        </div>

        <div className="mb-6">
          <div className="flex space-x-4">
            {(['weekly', 'monthly', 'all_time'] as const).map((period) => (
              <button
                key={period}
                onClick={() => setSelectedPeriod(period)}
                className={`px-4 py-2 rounded-md text-sm font-medium ${
                  selectedPeriod === period
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                {period === 'all_time' ? 'All Time' : period.charAt(0).toUpperCase() + period.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {filteredData.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg">
              No analytics data available for {selectedPeriod === 'all_time' ? 'all time' : selectedPeriod} period
            </div>
            <p className="text-gray-400 mt-2">
              Click "Refresh Analytics" to calculate current data
            </p>
          </div>
        ) : (
          <>
            <div className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  School Average
                </h3>
                <p className="text-3xl font-bold text-indigo-600">
                  {Math.round(overallAverage * 100) / 100}%
                </p>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Active Classrooms
                </h3>
                <p className="text-3xl font-bold text-green-600">
                  {Object.keys(classroomGroups).length}
                </p>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Total Assignments
                </h3>
                <p className="text-3xl font-bold text-blue-600">
                  {filteredData.reduce((sum, item) => sum + item.total_assignments, 0)}
                </p>
              </div>
            </div>

            <div className="space-y-6">
              {Object.entries(classroomGroups).map(([key, classroom]) => (
                <div key={key} className="bg-white rounded-lg shadow overflow-hidden">
                  <div className="px-6 py-4 bg-gray-50 border-b">
                    <h3 className="text-lg font-medium text-gray-900">
                      {classroom.classroom_name}
                    </h3>
                  </div>
                  
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {classroom.subjects.map((subject, index) => (
                        <div key={index} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start mb-3">
                            <h4 className="font-medium text-gray-900">
                              {subject.subject}
                            </h4>
                            <span className={`px-2 py-1 rounded text-xs font-medium ${
                              subject.average_score >= 90 
                                ? 'bg-green-100 text-green-800'
                                : subject.average_score >= 70
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {Math.round(subject.average_score * 100) / 100}%
                            </span>
                          </div>
                          
                          <div className="space-y-2 text-sm text-gray-600">
                            <div className="flex justify-between">
                              <span>Students:</span>
                              <span>{subject.total_students}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Assignments:</span>
                              <span>{subject.total_assignments}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Updated:</span>
                              <span>{new Date(subject.calculated_at).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {analyticsData.length > 0 && (
              <div className="mt-8 bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Performance Trends
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {(['weekly', 'monthly', 'all_time'] as const).map((period) => {
                    const periodData = analyticsData.filter(item => item.period === period)
                    const periodAverage = periodData.length > 0 
                      ? periodData.reduce((sum, item) => sum + item.average_score, 0) / periodData.length 
                      : 0

                    return (
                      <div key={period} className="text-center">
                        <h4 className="font-medium text-gray-900 mb-2">
                          {period === 'all_time' ? 'All Time' : period.charAt(0).toUpperCase() + period.slice(1)}
                        </h4>
                        <p className="text-2xl font-bold text-indigo-600">
                          {Math.round(periodAverage * 100) / 100}%
                        </p>
                        <p className="text-sm text-gray-500">
                          {periodData.reduce((sum, item) => sum + item.total_assignments, 0)} assignments
                        </p>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}