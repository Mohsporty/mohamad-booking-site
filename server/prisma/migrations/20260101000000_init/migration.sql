-- Initial schema for Mohamad booking platform

CREATE TABLE "Admin" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Admin_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Admin_email_key" ON "Admin"("email");

CREATE TABLE "Setting" (
    "id" TEXT NOT NULL DEFAULT 'singleton',
    "slotMinutes" INTEGER NOT NULL DEFAULT 45,
    "windowDays" INTEGER NOT NULL DEFAULT 28,
    "minNoticeMin" INTEGER NOT NULL DEFAULT 120,
    "autoConfirm" BOOLEAN NOT NULL DEFAULT true,
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Kuwait',
    "adminEmail" TEXT,
    "adminPhone" TEXT,
    "clientNotifications" BOOLEAN NOT NULL DEFAULT true,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Setting_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "WeeklyRule" (
    "id" TEXT NOT NULL,
    "dayOfWeek" INTEGER NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,

    CONSTRAINT "WeeklyRule_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Blackout" (
    "id" TEXT NOT NULL,
    "date" TEXT NOT NULL,

    CONSTRAINT "Blackout_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Blackout_date_key" ON "Blackout"("date");

CREATE TABLE "Booking" (
    "id" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "startTime" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "contact" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "notes" TEXT,
    "status" TEXT NOT NULL DEFAULT 'confirmed',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Booking_pkey" PRIMARY KEY ("id")
);

-- Prevent double-booking: at most one active (non-cancelled) booking per slot.
CREATE UNIQUE INDEX "Booking_active_slot_unique"
    ON "Booking"("date", "startTime")
    WHERE "status" <> 'cancelled';

CREATE INDEX "Booking_date_idx" ON "Booking"("date");
CREATE INDEX "Booking_status_idx" ON "Booking"("status");