import { MongoClient, Db } from 'mongodb'

const MONGODB_URI = process.env.MONGODB_URI!
const MONGODB_DATABASE = process.env.MONGODB_DATABASE!

let client: MongoClient | null = null
let db: Db | null = null

export async function connectToDatabase() {
  if (db) {
    return { client, db }
  }

  try {
    client = new MongoClient(MONGODB_URI)
    await client.connect()
    db = client.db(MONGODB_DATABASE)
    
    console.log('Connected to MongoDB')
    return { client, db }
  } catch (error) {
    console.error('Error connecting to MongoDB:', error)
    throw error
  }
}

export async function closeDatabaseConnection() {
  if (client) {
    await client.close()
    client = null
    db = null
  }
}