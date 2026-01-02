# User Credentials

This document contains the login credentials for all seeded users in the UDHAYAM system.

## 🔴 Super Admin (1 user)

Super admin has full system access.

| Email | Password | Name |
|-------|----------|------|
| superadmin@udhayam.com | Password123! | Rajesh Kumar |

## 🟣 Admin (1 user)

Admin can manage events, registrations, and users.

| Email | Password | Name |
|-------|----------|------|
| admin@udhayam.com |  Password123!  | Neha Gupta |

## 🔵 Department Admin (1 user)

Department admin manages department-specific events.

| Email | Password | Name | Department |
|-------|----------|------|------------|
| deptadmin@udhayam.com | Password123! | Karan Malhotra | Technical |

## 🟢 Coordinator (1 user)

Coordinator manages assigned events and registrations.

| Email | Password | Name | Department |
|-------|----------|------|------------|
| coordinator@udhayam.com | Password123! | Siddharth Rao | Technical |

## 🟡 Student User (1 user)

Student user can register for events and view their registrations.

| Email | Password | Name | College |
|-------|----------|------|---------|
| student@example.com | Password123! | Ananya Das | ABC College |

## 📝 Notes

- **Default Password**: All users have the same default password: `Password123!`
- **Login URL**: `/public/auth/login`
- **Registration URL**: `/public/auth/register`
- All users are pre-onboarded and ready to use
- Users can also sign in with Google OAuth if they prefer

## 🚀 Running the Seed

To create these users in your database, run:

```bash
npm run db:seed
```

This will create all 5 users (1 per role) with the credentials listed above.


