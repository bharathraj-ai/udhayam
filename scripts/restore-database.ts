/**
 * Database Restore Script
 * Restores database from a JSON backup file
 */

import prisma from '../lib/prisma'
import * as fs from 'fs'
import * as path from 'path'

async function restoreDatabase(backupFilePath: string) {
    console.log('📦 Starting database restore...\n')

    if (!fs.existsSync(backupFilePath)) {
        throw new Error(`Backup file not found: ${backupFilePath}`)
    }

    try {
        // Read backup file
        const backupData = JSON.parse(fs.readFileSync(backupFilePath, 'utf-8'))
        console.log(`📁 Loading backup from: ${backupFilePath}`)
        console.log(`📅 Backup created: ${backupData.timestamp}`)
        console.log(`📊 Backup version: ${backupData.version}\n`)

        // WARNING: This will delete all existing data!
        console.log('⚠️  WARNING: This will delete all existing data!')
        console.log('⚠️  Make sure you have a current backup before proceeding!\n')

        // Delete data in reverse order to respect foreign key constraints
        console.log('🗑️  Clearing existing data...\n')

        await prisma.teamRoomJoinRequest.deleteMany()
        await prisma.teamRoomMember.deleteMany()
        await prisma.teamRoom.deleteMany()
        await prisma.pass.deleteMany()
        await prisma.volunteerAssignment.deleteMany()
        await prisma.attendance.deleteMany()
        await prisma.registration.deleteMany()
        await prisma.favorite.deleteMany()
        await prisma.bandQR.deleteMany()
        await prisma.bandTemplate.deleteMany()
        await prisma.entryQR.deleteMany()
        await prisma.subDepartment.deleteMany()
        await prisma.department.deleteMany()
        await prisma.event.deleteMany()
        await prisma.user.deleteMany()

        console.log('✅ Existing data cleared\n')
        console.log('📥 Restoring data...\n')

        // Restore data in order respecting foreign key constraints
        const stats: any = {}

        // Restore Users
        if (backupData.data.users?.length > 0) {
            console.log('Restoring users...')
            for (const user of backupData.data.users) {
                await prisma.user.create({ data: user })
            }
            stats.users = backupData.data.users.length
        }

        // Restore Events
        if (backupData.data.events?.length > 0) {
            console.log('Restoring events...')
            for (const event of backupData.data.events) {
                await prisma.event.create({ data: event })
            }
            stats.events = backupData.data.events.length
        }

        // Restore Departments
        if (backupData.data.departments?.length > 0) {
            console.log('Restoring departments...')
            for (const dept of backupData.data.departments) {
                await prisma.department.create({ data: dept })
            }
            stats.departments = backupData.data.departments.length
        }

        // Restore SubDepartments
        if (backupData.data.subDepartments?.length > 0) {
            console.log('Restoring sub-departments...')
            for (const subDept of backupData.data.subDepartments) {
                await prisma.subDepartment.create({ data: subDept })
            }
            stats.subDepartments = backupData.data.subDepartments.length
        }

        // Restore Favorites
        if (backupData.data.favorites?.length > 0) {
            console.log('Restoring favorites...')
            for (const favorite of backupData.data.favorites) {
                await prisma.favorite.create({ data: favorite })
            }
            stats.favorites = backupData.data.favorites.length
        }

        // Restore Registrations
        if (backupData.data.registrations?.length > 0) {
            console.log('Restoring registrations...')
            for (const reg of backupData.data.registrations) {
                await prisma.registration.create({ data: reg })
            }
            stats.registrations = backupData.data.registrations.length
        }

        // Restore EntryQRs
        if (backupData.data.entryQRs?.length > 0) {
            console.log('Restoring entry QR codes...')
            for (const qr of backupData.data.entryQRs) {
                await prisma.entryQR.create({ data: qr })
            }
            stats.entryQRs = backupData.data.entryQRs.length
        }

        // Restore BandTemplates
        if (backupData.data.bandTemplates?.length > 0) {
            console.log('Restoring band templates...')
            for (const template of backupData.data.bandTemplates) {
                await prisma.bandTemplate.create({ data: template })
            }
            stats.bandTemplates = backupData.data.bandTemplates.length
        }

        // Restore BandQRs
        if (backupData.data.bandQRs?.length > 0) {
            console.log('Restoring band QR codes...')
            for (const bandQr of backupData.data.bandQRs) {
                await prisma.bandQR.create({ data: bandQr })
            }
            stats.bandQRs = backupData.data.bandQRs.length
        }

        // Restore Attendance
        if (backupData.data.attendance?.length > 0) {
            console.log('Restoring attendance...')
            for (const att of backupData.data.attendance) {
                await prisma.attendance.create({ data: att })
            }
            stats.attendance = backupData.data.attendance.length
        }

        // Restore VolunteerAssignments
        if (backupData.data.volunteerAssignments?.length > 0) {
            console.log('Restoring volunteer assignments...')
            for (const assignment of backupData.data.volunteerAssignments) {
                await prisma.volunteerAssignment.create({ data: assignment })
            }
            stats.volunteerAssignments = backupData.data.volunteerAssignments.length
        }

        // Restore Passes
        if (backupData.data.passes?.length > 0) {
            console.log('Restoring passes...')
            for (const pass of backupData.data.passes) {
                await prisma.pass.create({ data: pass })
            }
            stats.passes = backupData.data.passes.length
        }

        // Restore TeamRooms
        if (backupData.data.teamRooms?.length > 0) {
            console.log('Restoring team rooms...')
            for (const room of backupData.data.teamRooms) {
                await prisma.teamRoom.create({ data: room })
            }
            stats.teamRooms = backupData.data.teamRooms.length
        }

        // Restore TeamRoomMembers
        if (backupData.data.teamRoomMembers?.length > 0) {
            console.log('Restoring team room members...')
            for (const member of backupData.data.teamRoomMembers) {
                await prisma.teamRoomMember.create({ data: member })
            }
            stats.teamRoomMembers = backupData.data.teamRoomMembers.length
        }

        // Restore TeamRoomJoinRequests
        if (backupData.data.teamRoomJoinRequests?.length > 0) {
            console.log('Restoring team room join requests...')
            for (const request of backupData.data.teamRoomJoinRequests) {
                await prisma.teamRoomJoinRequest.create({ data: request })
            }
            stats.teamRoomJoinRequests = backupData.data.teamRoomJoinRequests.length
        }

        console.log('\n✅ Restore completed successfully!')
        console.log('\n📊 Restore Statistics:')
        Object.entries(stats).forEach(([table, count]) => {
            console.log(`   ${table}: ${count} records restored`)
        })

    } catch (error) {
        console.error('❌ Error during restore:', error)
        throw error
    } finally {
        await prisma.$disconnect()
    }
}

// Get backup file from command line argument
const backupFile = process.argv[2]

if (!backupFile) {
    console.error('❌ Please provide a backup file path')
    console.log('Usage: npx tsx scripts/restore-database.ts <backup-file-path>')
    console.log('Example: npx tsx scripts/restore-database.ts backups/database-backup-2025-12-27.json')
    process.exit(1)
}

// Run restore
restoreDatabase(backupFile)
    .then(() => {
        console.log('\n🎉 Database restore process completed!')
        process.exit(0)
    })
    .catch((error) => {
        console.error('\n💥 Restore failed:', error)
        process.exit(1)
    })
