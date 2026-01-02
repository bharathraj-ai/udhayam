-- CreateEnum
CREATE TYPE "EventCategory" AS ENUM ('Technical', 'Cultural', 'Sports', 'Academic', 'Workshop');

-- CreateEnum
CREATE TYPE "ParticipationType" AS ENUM ('Solo', 'Team');

-- CreateEnum
CREATE TYPE "EventStatus" AS ENUM ('Scheduled', 'Active', 'Completed', 'Cancelled');

-- CreateEnum
CREATE TYPE "PageLayout" AS ENUM ('default', 'minimal', 'detailed');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('superadmin', 'admin', 'department_admin', 'coordinator', 'student_user');

-- CreateEnum
CREATE TYPE "SubDepartmentStatus" AS ENUM ('active', 'inactive', 'archived');

-- CreateEnum
CREATE TYPE "DepartmentStatus" AS ENUM ('active', 'inactive', 'archived');

-- CreateEnum
CREATE TYPE "BandStatus" AS ENUM ('unassigned', 'assigned', 'lost', 'damaged');

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "google_id" VARCHAR(255),
    "email" VARCHAR(255) NOT NULL,
    "password" VARCHAR(255),
    "role" "UserRole" NOT NULL DEFAULT 'student_user',
    "display_name" VARCHAR(255),
    "photo_url" TEXT,
    "is_onboarded" BOOLEAN NOT NULL DEFAULT false,
    "full_name" VARCHAR(255),
    "college_code" VARCHAR(100),
    "college_name" VARCHAR(255),
    "department" VARCHAR(100),
    "year" VARCHAR(50),
    "mobile" VARCHAR(20),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "events" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "category" "EventCategory" NOT NULL,
    "date" VARCHAR(50) NOT NULL,
    "time" VARCHAR(50) NOT NULL,
    "location" VARCHAR(255),
    "description" TEXT NOT NULL,
    "image" TEXT NOT NULL DEFAULT 'https://res.cloudinary.com/dicccbpll/image/upload/v1765427923/udhayam/images/public/placeholder.svg',
    "fee" DECIMAL(10,2) NOT NULL DEFAULT 0,
    "capacity" INTEGER NOT NULL DEFAULT 100,
    "participants" INTEGER NOT NULL DEFAULT 0,
    "participation_type" "ParticipationType" NOT NULL DEFAULT 'Solo',
    "min_team_members" INTEGER,
    "max_team_members" INTEGER,
    "status" "EventStatus" NOT NULL DEFAULT 'Scheduled',
    "rules" JSONB NOT NULL DEFAULT '[]',
    "schedule" JSONB NOT NULL DEFAULT '[]',
    "hero_image" TEXT,
    "page_layout" "PageLayout" NOT NULL DEFAULT 'default',
    "primary_color" VARCHAR(7) NOT NULL DEFAULT '#2563eb',
    "secondary_color" VARCHAR(7) NOT NULL DEFAULT '#7c3aed',
    "custom_sections" JSONB NOT NULL DEFAULT '[]',
    "show_stats" BOOLEAN NOT NULL DEFAULT true,
    "show_rules" BOOLEAN NOT NULL DEFAULT true,
    "show_schedule" BOOLEAN NOT NULL DEFAULT true,
    "cta_text" VARCHAR(100) NOT NULL DEFAULT 'Register Now',
    "cta_button_color" VARCHAR(7) NOT NULL DEFAULT '#2563eb',
    "created_by" INTEGER,
    "updated_by" INTEGER,
    "is_deleted" BOOLEAN NOT NULL DEFAULT false,
    "deleted_at" TIMESTAMP(3),
    "is_featured" BOOLEAN NOT NULL DEFAULT false,
    "coordinator_name" VARCHAR(255),
    "coordinator_phone" VARCHAR(20),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "favorites" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "eventId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "favorites_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "departments" (
    "id" TEXT NOT NULL,
    "unique_id" VARCHAR(50) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "description" TEXT,
    "head_of_department" VARCHAR(255),
    "email" VARCHAR(255),
    "phone" VARCHAR(20),
    "address" TEXT,
    "location" VARCHAR(255),
    "website" VARCHAR(255),
    "status" "DepartmentStatus" NOT NULL DEFAULT 'active',
    "established_date" TIMESTAMP(3),
    "total_students" INTEGER DEFAULT 0,
    "total_faculty" INTEGER DEFAULT 0,
    "additional_info" JSONB DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "departments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sub_departments" (
    "id" TEXT NOT NULL,
    "unique_id" VARCHAR(50) NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "description" TEXT,
    "head_of_sub_department" VARCHAR(255),
    "email" VARCHAR(255),
    "phone" VARCHAR(20),
    "location" VARCHAR(255),
    "status" "SubDepartmentStatus" NOT NULL DEFAULT 'active',
    "total_members" INTEGER DEFAULT 0,
    "additional_info" JSONB DEFAULT '{}',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sub_departments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "entry_qrs" (
    "id" TEXT NOT NULL,
    "user_id" INTEGER NOT NULL,
    "qr_payload" TEXT NOT NULL,
    "qr_image" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "entry_qrs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "band_templates" (
    "id" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "band_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "band_qrs" (
    "id" TEXT NOT NULL,
    "qr_id" VARCHAR(50) NOT NULL,
    "qr_code" TEXT NOT NULL,
    "qr_image" TEXT NOT NULL,
    "user_id" INTEGER,
    "extra" JSONB,
    "template_id" TEXT NOT NULL,
    "status" "BandStatus" NOT NULL DEFAULT 'unassigned',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "band_qrs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_google_id_key" ON "users"("google_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_google_id_idx" ON "users"("google_id");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "users"("role");

-- CreateIndex
CREATE INDEX "users_department_idx" ON "users"("department");

-- CreateIndex
CREATE INDEX "events_category_idx" ON "events"("category");

-- CreateIndex
CREATE INDEX "events_status_idx" ON "events"("status");

-- CreateIndex
CREATE INDEX "events_created_at_idx" ON "events"("created_at" DESC);

-- CreateIndex
CREATE INDEX "events_is_deleted_idx" ON "events"("is_deleted");

-- CreateIndex
CREATE INDEX "events_created_by_idx" ON "events"("created_by");

-- CreateIndex
CREATE INDEX "events_is_featured_idx" ON "events"("is_featured");

-- CreateIndex
CREATE INDEX "events_category_status_is_deleted_idx" ON "events"("category", "status", "is_deleted");

-- CreateIndex
CREATE INDEX "events_is_featured_is_deleted_idx" ON "events"("is_featured", "is_deleted");

-- CreateIndex
CREATE INDEX "favorites_userId_idx" ON "favorites"("userId");

-- CreateIndex
CREATE INDEX "favorites_eventId_idx" ON "favorites"("eventId");

-- CreateIndex
CREATE UNIQUE INDEX "favorites_userId_eventId_key" ON "favorites"("userId", "eventId");

-- CreateIndex
CREATE UNIQUE INDEX "departments_unique_id_key" ON "departments"("unique_id");

-- CreateIndex
CREATE UNIQUE INDEX "departments_code_key" ON "departments"("code");

-- CreateIndex
CREATE INDEX "departments_unique_id_idx" ON "departments"("unique_id");

-- CreateIndex
CREATE INDEX "departments_code_idx" ON "departments"("code");

-- CreateIndex
CREATE INDEX "departments_status_idx" ON "departments"("status");

-- CreateIndex
CREATE UNIQUE INDEX "sub_departments_unique_id_key" ON "sub_departments"("unique_id");

-- CreateIndex
CREATE UNIQUE INDEX "sub_departments_code_key" ON "sub_departments"("code");

-- CreateIndex
CREATE INDEX "sub_departments_unique_id_idx" ON "sub_departments"("unique_id");

-- CreateIndex
CREATE INDEX "sub_departments_code_idx" ON "sub_departments"("code");

-- CreateIndex
CREATE INDEX "sub_departments_status_idx" ON "sub_departments"("status");

-- CreateIndex
CREATE UNIQUE INDEX "entry_qrs_user_id_key" ON "entry_qrs"("user_id");

-- CreateIndex
CREATE INDEX "entry_qrs_user_id_idx" ON "entry_qrs"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "band_qrs_qr_id_key" ON "band_qrs"("qr_id");

-- CreateIndex
CREATE INDEX "band_qrs_qr_id_idx" ON "band_qrs"("qr_id");

-- CreateIndex
CREATE INDEX "band_qrs_user_id_idx" ON "band_qrs"("user_id");

-- CreateIndex
CREATE INDEX "band_qrs_status_idx" ON "band_qrs"("status");

-- CreateIndex
CREATE INDEX "band_qrs_template_id_idx" ON "band_qrs"("template_id");

-- AddForeignKey
ALTER TABLE "events" ADD CONSTRAINT "events_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "events" ADD CONSTRAINT "events_updated_by_fkey" FOREIGN KEY ("updated_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "events"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "band_qrs" ADD CONSTRAINT "band_qrs_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "band_templates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
