import { connectToDatabase, closeDatabaseConnection } from './mongodb'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function syncClassroomAverages() {
  try {
    const { data, error } = await supabase.rpc('get_classroom_averages')
    if (error) throw error

    const { db } = await connectToDatabase()
    const collection = db.collection('classroom_averages')

    const bulkOps = data.map((row: any) => ({
      updateOne: {
        filter: {
          classroom_id: row.classroom_id,
          date: new Date().toISOString().slice(0, 10) // daily partition
        },
        update: { $set: { ...row, updated_at: new Date() } },
        upsert: true
      }
    }))

    if (bulkOps.length > 0) {
      await collection.bulkWrite(bulkOps)
      console.log(`✅ Synced ${bulkOps.length} classroom averages`)
    }

    return { success: true, count: bulkOps.length }
  } catch (err) {
    console.error('Sync error:', err)
    throw err
  } finally {
    await closeDatabaseConnection()
  }
}
