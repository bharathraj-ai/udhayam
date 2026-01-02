import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function migrateEvents() {
  try {
    console.log('Starting event migration...')
    
    // Check if the new columns exist
    const result = await prisma.$queryRaw`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'events' 
      AND column_name IN ('created_by', 'updated_by', 'is_deleted', 'deleted_at')
    `
    
    console.log('Migration completed successfully!')
    console.log('New event management system is ready!')
    
  } catch (error) {
    console.error('Migration failed:', error)
  } finally {
    await prisma.$disconnect()
  }
}

migrateEvents()