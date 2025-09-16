import { supabaseAdmin } from '@/lib/supabase/server'
import { connectToDatabase } from '@/lib/mongodb'
import { redirect } from 'next/navigation'
import AnalyticsDashboard from './analytics-dashboard'

export default async function Analytics() {
  const { data: { user } } = await supabaseAdmin.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: userData } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!userData || !['teacher', 'head_teacher'].includes(userData.role)) {
    redirect('/dashboard')
  }

  try {
    const { db } = await connectToDatabase()
    const collection = db!.collection('class_averages')
    
    const analyticsData = await collection
      .find({ school_id: userData.school_id })
      .sort({ calculated_at: -1 })
      .limit(100)
      .toArray()

    return (
      <AnalyticsDashboard 
        user={userData} 
        analyticsData={JSON.parse(JSON.stringify(analyticsData))} 
      />
    )
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return (
      <AnalyticsDashboard 
        user={userData} 
        analyticsData={[]} 
      />
    )
  }
}