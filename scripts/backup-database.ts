/**
 * Database Backup Script
 * Creates a JSON backup of all database tables
 */

import prisma from '../lib/prisma'
import * as fs from 'fs'
import * as path from 'path'

async function backupDatabase() {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const backupDir = path.join(process.cwd(), 'backups')
    const backupFile = path.join(backupDir, `database-backup-${timestamp}.json`)

    // Create backups directory if it doesn't exist
    if (!fs.existsSync(backupDir)) {
        fs.mkdirSync(backupDir, { recursive: true })
    }

    console.log('📦 Starting database backup...\n')

    try {
        const backup = {
            timestamp: new Date().toISOString(),
            version: '1.0',
            data: {} as any,
            stats: {} as any,
        }

        // Backup Users
        console.log('Backing up users...')
        backup.data.users = await prisma.user.findMany()
        backup.stats.users = backup.data.users.length

        // Backup Events
        console.log('Backing up events...')
        backup.data.events = await prisma.event.findMany()
        backup.stats.events = backup.data.events.length

        // Backup Favorites
        console.log('Backing up favorites...')
        backup.data.favorites = await prisma.favorite.findMany()
        backup.stats.favorites = backup.data.favorites.length

        // Backup Registrations
        console.log('Backing up registrations...')
        backup.data.registrations = await prisma.registration.findMany()
        backup.stats.registrations = backup.data.registrations.length

        // Backup Attendance
        console.log('Backing up attendance...')
        backup.data.attendance = await prisma.attendance.findMany()
        backup.stats.attendance = backup.data.attendance.length

        // Backup Departments
        console.log('Backing up departments...')
        backup.data.departments = await prisma.department.findMany()
        backup.stats.departments = backup.data.departments.length

        // Backup SubDepartments
        console.log('Backing up sub-departments...')
        backup.data.subDepartments = await prisma.subDepartment.findMany()
        backup.stats.subDepartments = backup.data.subDepartments.length

        // Backup EntryQRs
        console.log('Backing up entry QR codes...')
        backup.data.entryQRs = await prisma.entryQR.findMany()
        backup.stats.entryQRs = backup.data.entryQRs.length

        // Backup BandTemplates
        console.log('Backing up band templates...')
        backup.data.bandTemplates = await prisma.bandTemplate.findMany()
        backup.stats.bandTemplates = backup.data.bandTemplates.length

        // Backup BandQRs
        console.log('Backing up band QR codes...')
        backup.data.bandQRs = await prisma.bandQR.findMany()
        backup.stats.bandQRs = backup.data.bandQRs.length

        // Backup VolunteerAssignments
        console.log('Backing up volunteer assignments...')
        backup.data.volunteerAssignments = await prisma.volunteerAssignment.findMany()
        backup.stats.volunteerAssignments = backup.data.volunteerAssignments.length

        // Backup Passes
        console.log('Backing up passes...')
        backup.data.passes = await prisma.pass.findMany()
        backup.stats.passes = backup.data.passes.length

        // Backup TeamRooms
        console.log('Backing up team rooms...')
        backup.data.teamRooms = await prisma.teamRoom.findMany()
        backup.stats.teamRooms = backup.data.teamRooms.length

        // Backup TeamRoomMembers
        console.log('Backing up team room members...')
        backup.data.teamRoomMembers = await prisma.teamRoomMember.findMany()
        backup.stats.teamRoomMembers = backup.data.teamRoomMembers.length

        // Backup TeamRoomJoinRequests
        console.log('Backing up team room join requests...')
        backup.data.teamRoomJoinRequests = await prisma.teamRoomJoinRequest.findMany()
        backup.stats.teamRoomJoinRequests = backup.data.teamRoomJoinRequests.length

        // Write backup to file
        fs.writeFileSync(backupFile, JSON.stringify(backup, null, 2))

        console.log('\n✅ Backup completed successfully!')
        console.log(`📁 Backup saved to: ${backupFile}`)
        console.log('\n📊 Backup Statistics:')
        Object.entries(backup.stats).forEach(([table, count]) => {
            console.log(`   ${table}: ${count} records`)
        })

        const fileSizeInMB = (fs.statSync(backupFile).size / (1024 * 1024)).toFixed(2)
        console.log(`\n💾 Backup file size: ${fileSizeInMB} MB`)

        return backupFile
    } catch (error) {
        console.error('❌ Error during backup:', error)
        throw error
    } finally {
        await prisma.$disconnect()
    }
}

// Run backup
backupDatabase()
    .then((backupFile) => {
        console.log('\n🎉 Database backup process completed!')
        process.exit(0)
    })
    .catch((error) => {
        console.error('\n💥 Backup failed:', error)
        process.exit(1)
    })
