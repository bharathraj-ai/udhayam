# Featured Events Feature

## Overview
Added the ability to mark events as "Featured" to display them on the home page instead of hardcoded events.

## Changes Made

### 1. Database Schema
- Added `isFeatured` boolean field to Event model (default: false)
- Added index on `isFeatured` for efficient queries

### 2. Event Form
- Added "Featured Event" checkbox in the event creation/editing form
- Located after the Status field
- Label: "Featured Event (Display on home page)"

### 3. API Updates
- Added `isFeatured` field to event creation/update
- Added `isFeatured` query parameter to filter featured events
- Example: `/api/events?isFeatured=true&limit=3`

### 4. Home Page
- Changed "Upcoming Events" to "Featured Events"
- Removed hardcoded events
- Now fetches featured events dynamically from API
- Shows loading state while fetching
- Shows "No featured events" message if none exist
- Displays up to 3 featured events

## Usage

### For Admins/Superadmins:
1. Go to Event Management
2. Create or edit an event
3. Check the "Featured Event" checkbox
4. Save the event
5. The event will now appear on the home page

### For Users:
- Visit the home page to see featured events
- Featured events are displayed in the "Featured Events" section
- Click "View All" to see all events

## Technical Details

### Database Migration
```bash
npx prisma db push
```

### API Endpoint
```
GET /api/events?isFeatured=true&limit=3
```

### Response Format
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "Event Name",
      "isFeatured": true,
      ...
    }
  ],
  "pagination": {...}
}
```

## Benefits
- Dynamic content management
- No code changes needed to update featured events
- Admins have full control over which events are featured
- Automatic caching for better performance
- Scalable solution for growing event catalog
