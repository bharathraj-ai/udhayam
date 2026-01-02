-- CreateEnum
CREATE TYPE "JoinRequestStatus" AS ENUM ('pending', 'accepted', 'rejected');

-- CreateTable
CREATE TABLE "team_room_join_requests" (
    "id" SERIAL NOT NULL,
    "room_id" TEXT NOT NULL,
    "user_id" INTEGER NOT NULL,
    "status" "JoinRequestStatus" NOT NULL DEFAULT 'pending',
    "requested_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "responded_at" TIMESTAMP(3),

    CONSTRAINT "team_room_join_requests_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "team_room_join_requests_room_id_user_id_key" ON "team_room_join_requests"("room_id", "user_id");

-- CreateIndex
CREATE INDEX "team_room_join_requests_room_id_idx" ON "team_room_join_requests"("room_id");

-- CreateIndex
CREATE INDEX "team_room_join_requests_user_id_idx" ON "team_room_join_requests"("user_id");

-- CreateIndex
CREATE INDEX "team_room_join_requests_status_idx" ON "team_room_join_requests"("status");

-- CreateIndex
CREATE INDEX "team_room_join_requests_room_id_status_idx" ON "team_room_join_requests"("room_id", "status");

-- AddForeignKey
ALTER TABLE "team_room_join_requests" ADD CONSTRAINT "team_room_join_requests_room_id_fkey" FOREIGN KEY ("room_id") REFERENCES "team_rooms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "team_room_join_requests" ADD CONSTRAINT "team_room_join_requests_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

