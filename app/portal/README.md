# Portal Structure

This directory contains all the portal pages for different user roles in the UDHAYAM system.

## Portals

### 1. Super Admin Portal
- **Route**: `/portal/superadmin`
- **Component**: `components/portals/superadmin/superadmin-dashboard.tsx`
- **Access**: Super Admin role only
- **Features**: Full system access, manage all admins and roles, system settings

### 2. Admin Portal
- **Route**: `/portal/admin`
- **Component**: `components/portals/admin/admin-portal-dashboard.tsx`
- **Access**: Admin role only
- **Features**: Manage events, registrations, users, payment reports

### 3. Coordinator Portal
- **Route**: `/portal/coordinator`
- **Component**: `components/portals/coordinator/coordinator-dashboard.tsx`
- **Access**: Coordinator role only
- **Features**: Manage assigned events, handle registrations

### 4. User Portal
- **Route**: `/portal/user`
- **Component**: `components/portals/user/user-portal-dashboard.tsx`
- **Access**: Student/User role
- **Features**: View registered events, digital passes, favorites

### 5. Public Portal
- **Routes**: `/`, `/events`, `/about`, `/contact`
- **Access**: Public (no authentication required)
- **Features**: Browse events, view event details, contact information

## Folder Structure

```
app/
  portal/
    superadmin/
      page.tsx
    admin/
      page.tsx
    coordinator/
      page.tsx
    user/
      page.tsx

components/
  portals/
    superadmin/
      superadmin-dashboard.tsx
    admin/
      admin-portal-dashboard.tsx
    coordinator/
      coordinator-dashboard.tsx
    user/
      user-portal-dashboard.tsx
```

## Roles

1. **Super Admin** - Full system access
2. **Admin** - Manage events and users
3. **Department Admin** - Manage department-specific events
4. **Coordinator** - Manage assigned events and registrations
5. **Student/User** - Register and view events

