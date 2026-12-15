-- CreateTable
CREATE TABLE "StatusLog" (
    "id" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "status" "DeviceStatus" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StatusLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StatusLog_deviceId_createdAt_idx" ON "StatusLog"("deviceId", "createdAt");

-- AddForeignKey
ALTER TABLE "StatusLog" ADD CONSTRAINT "StatusLog_deviceId_fkey" FOREIGN KEY ("deviceId") REFERENCES "Device"("id") ON DELETE CASCADE ON UPDATE CASCADE;
