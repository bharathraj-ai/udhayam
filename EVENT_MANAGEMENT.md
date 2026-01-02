# Event Management System

## Overview
A comprehensive event management system for the UDHAYAM platform with role-based access control, efficient database operations, and optimized performance for high-traffic scenarios.

## Features

### 🔐 Role-Based Access Control
- **Superadmin**: Full event management (CRUD + bulk operations)
- **Admin**: Full event management (CRUD operations)
- **Other Roles**: View-only access to events

### 🚀 Performance Optimizations
- **Caching**: In-memory cache for public event listings (5-minute TTL)
- **Pagination**: Efficient database queries with pagination
- **Indexing**: Optimized database indexes for fast queries
- **Bulk Operations**: Efficient bulk delete/update operations

### 📊 Database Features
- **Audit Trail**: Track who created/updated events
- **Soft Delete**: Events are soft-deleted for data integrity
- **Relations**: Proper foreign key relationships
- **Validation**: Comprehensive data validation

## API Endpoints

### Events API (`/api/events`)
- `GET` - List events with pagination and filtering
- `POST` - Create new event (Admin/Superadmin only)
- `PUT` - Update event (Admin/Superadmin only)
- `DELETE` - Soft delete event (Admin/Superadmin only)

### Bulk Operations API (`/api/events/bulk`)
- `POST` - Bulk operations (delete, updateStatus, restore, permanentDelete)

## Database Schema Changes

### New Event Fields
```sql
-- Audit trail
created_by INTEGER REFERENCES users(id)
updated_by INTEGER REFERENCES users(id)

-- Soft delete
is_deleted BOOLEAN DEFAULT false
deleted_at TIMESTAMP

-- Indexes for performance
CREATE INDEX idx_events_created_by ON events(created_by);
CREATE INDEX idx_events_is_deleted ON events(is_deleted);
```

## Usage

### 1. Access Event Management
- **Superadmin**: Portal → Event Management
- **Admin**: Portal → Event Management

### 2. Create Events
```typescript
// Event creation with full customization
const eventData = {
  name: "Tech Hackathon 2024",
  category: "Technical",
  date: "15 Nov 2024",
  time: "09:00 AM - 05:00 PM",
  description: "48-hour coding marathon",
  fee: 500,
  capacity: 100,
  participationType: "Team",
  minTeamMembers: 2,
  maxTeamMembers: 4,
  // Page customization options
  heroImage: "/hackathon-hero.jpg",
  primaryColor: "#2563eb",
  customSections: [...]
}
```

### 3. Bulk Operations
```typescript
// Bulk delete events
await fetch('/api/events/bulk', {
  method: 'POST',
  body: JSON.stringify({
    action: 'delete',
    eventIds: [1, 2, 3]
  })
})
```

## Performance Considerations

### For 1000+ Concurrent Users
1. **Caching Strategy**: Public events cached for 5 minutes
2. **Database Optimization**: Proper indexing and pagination
3. **Efficient Queries**: Only fetch necessary data
4. **Bulk Operations**: Minimize database round trips

### Cache Management
```typescript
// Cache is automatically managed
// - Invalidated on create/update/delete
// - 5-minute TTL for public requests
// - Admin requests bypass cache for real-time data
```

## Security Features

### Authentication & Authorization
- JWT-based authentication
- Role-based access control
- Request validation middleware

### Data Protection
- Input sanitization
- SQL injection prevention
- XSS protection

## Migration Guide

### 1. Update Database Schema
```bash
npx prisma db push
```

### 2. Run Migration Script
```bash
npx ts-node scripts/migrate-events.ts
```

### 3. Verify Setup
- Check superadmin portal for event management
- Test event creation/editing
- Verify public event display

## Component Structure

```
components/portals/
├── admin/
│   ├── admin-event-management.tsx    # Admin event management
│   └── event-form.tsx               # Event creation/editing form
├── superadmin/
│   └── superadmin-event-management.tsx # Superadmin event management
└── public/
    └── events-browser.tsx           # Public event display
```

## API Structure

```
app/api/events/
├── route.ts                         # Main events CRUD
├── bulk/
│   └── route.ts                    # Bulk operations
└── [id]/
    └── route.ts                    # Individual event operations
```

## Best Practices

### 1. Event Creation
- Always provide required fields (name, category, date, time, description)
- Use appropriate participation types (Solo/Team)
- Set realistic capacity limits
- Optimize images for web display

### 2. Performance
- Use pagination for large event lists
- Cache public data appropriately
- Minimize database queries
- Use bulk operations for multiple items

### 3. Security
- Validate all input data
- Check user permissions
- Use parameterized queries
- Implement rate limiting for production

## Troubleshooting

### Common Issues
1. **Events not displaying**: Check cache invalidation
2. **Permission denied**: Verify user role and authentication
3. **Slow queries**: Check database indexes
4. **Form validation errors**: Ensure all required fields are provided

### Debug Mode
```typescript
// Enable debug logging
console.log('Event cache status:', eventCache.get('events'))
console.log('User permissions:', hasEventManagementAccess(userRole))
```

## Future Enhancements

### Planned Features
- Event registration system
- Email notifications
- Event analytics dashboard
- Advanced filtering options
- Export functionality
- Event templates

### Scalability Improvements
- Redis caching for production
- Database connection pooling
- CDN for event images
- Search indexing (Elasticsearch)

## Support

For issues or questions:
1. Check this documentation
2. Review API responses for error details
3. Check browser console for client-side errors
4. Verify database schema is up to date