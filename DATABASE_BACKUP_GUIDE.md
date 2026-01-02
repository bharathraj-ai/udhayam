# Database Backup & Restore Guide

This guide explains how to backup and restore your UDHAYAM database.

## 📦 Backup Your Database

### Quick Backup

Run this command to create a complete backup of your database:

```bash
npm run db:backup
```

This will create a JSON file in the `backups/` directory with a timestamp, for example:
```
backups/database-backup-2025-12-27T11-53-58-123Z.json
```

### What Gets Backed Up?

The backup includes **ALL** data from these tables:
- ✅ Users (with login credentials and profiles)
- ✅ Events (all event data)
- ✅ Favorites
- ✅ Registrations
- ✅ Attendance records
- ✅ Departments & Sub-departments
- ✅ QR codes (entry and band)
- ✅ Volunteer assignments
- ✅ Passes
- ✅ Team rooms and members

### Backup Output Example

```
📦 Starting database backup...

Backing up users...
Backing up events...
Backing up favorites...
...

✅ Backup completed successfully!
📁 Backup saved to: backups/database-backup-2025-12-27T11-53-58-123Z.json

📊 Backup Statistics:
   users: 150 records
   events: 45 records
   favorites: 320 records
   ...

💾 Backup file size: 2.45 MB
```

---

## 🔄 Restore Your Database

### ⚠️ IMPORTANT WARNING

**Restoring will DELETE all current data and replace it with backup data!**

Always create a fresh backup before restoring:
```bash
npm run db:backup
npm run db:restore backups/your-backup-file.json
```

### Restore Command

```bash
npm run db:restore backups/database-backup-2025-12-27T11-53-58-123Z.json
```

Replace the filename with your actual backup file.

### Restore Process

1. **Clears all existing data** (respecting foreign key constraints)
2. **Restores data from backup** in the correct order
3. **Reports statistics** on what was restored

---

## 💡 Best Practices

### Regular Backups

Create backups regularly, especially:
- ✅ Before major changes or migrations
- ✅ Before deploying to production
- ✅ After adding important data
- ✅ Daily during active event periods

### Backup Storage

1. **Keep multiple backups** - Don't rely on just one
2. **Store backups safely** - Copy to cloud storage (Google Drive, Dropbox, etc.)
3. **Test restores** - Occasionally test that backups work
4. **Name backups clearly** - The scripts automatically add timestamps

### Example Backup Workflow

```bash
# 1. Create a backup before making changes
npm run db:backup

# 2. Make your changes (migrations, data updates, etc.)
# ... do your work ...

# 3. Create another backup after changes
npm run db:backup

# 4. If something goes wrong, restore from the first backup
npm run db:restore backups/database-backup-YYYY-MM-DD.json
```

---

## 🗂️ Backup File Location

All backups are saved in:
```
c:\Users\bhara\Downloads\project\udhayam-main\udhayam-main\backups\
```

### Backup File Format

Backups are saved as **JSON files** with this structure:
```json
{
  "timestamp": "2025-12-27T11:53:58.123Z",
  "version": "1.0",
  "data": {
    "users": [...],
    "events": [...],
    "favorites": [...]
  },
  "stats": {
    "users": 150,
    "events": 45,
    "favorites": 320
  }
}
```

---

## 🚨 Troubleshooting

### "Backup file not found"
- Check that the file path is correct
- Use backslashes on Windows: `backups\filename.json`

### "Error during backup"
- Check your database connection in `.env`
- Make sure the dev server is not running
- Check that you have disk space available

### "Error during restore"
- Make sure the backup file is valid JSON
- Check that the backup version is compatible
- Verify your database is accessible

---

## 📞 Quick Reference

| Command | Description |
|---------|-------------|
| `npm run db:backup` | Create a new backup |
| `npm run db:restore <file>` | Restore from backup |
| `npm run db:studio` | View database in Prisma Studio |
| `npm run db:check` | Check database health |

---

## 🎯 Recovery Scenarios

### Lost All Data

```bash
# Find your most recent backup
dir backups

# Restore from backup
npm run db:restore backups\database-backup-2025-12-27T11-53-58-123Z.json
```

### Need to Roll Back Changes

```bash
# Create backup of current state (just in case)
npm run db:backup

# Restore from before the changes
npm run db:restore backups\database-backup-BEFORE-CHANGES.json
```

### Clone Database to Another Environment

```bash
# On source environment
npm run db:backup

# Copy the backup file to target environment
# Then on target environment
npm run db:restore backups\database-backup-from-source.json
```

---

**💡 TIP**: Always keep at least 3 recent backups. Disk space is cheap, data loss is expensive!
