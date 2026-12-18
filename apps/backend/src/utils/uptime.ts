import { DeviceStatus, StatusLog } from "../generated/prisma";

export const calculateUptime = (
  logs: StatusLog[],
  initialStatus: DeviceStatus | null,
  windowStart: Date,
  windowEnd: Date,
): number | null => {
  if (initialStatus === null && logs.length === 0) {
    return null;
  }
  const sorted = [...logs].sort(
    (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
  );

  const effectiveStart =
    initialStatus !== null ? windowStart : sorted[0].createdAt;
  let currentStatus = initialStatus !== null ? initialStatus : sorted[0].status;
  let currentTime = effectiveStart;
  let onlineMs = 0;
  for (const log of sorted) {
    const intervalMs = log.createdAt.getTime() - currentTime.getTime();
    if (currentStatus === DeviceStatus.ONLINE) {
      onlineMs += intervalMs;
    }
    currentStatus = log.status;
    currentTime = log.createdAt;
  }
  const lengthTail = windowEnd.getTime() - currentTime.getTime();
  if (currentStatus === DeviceStatus.ONLINE) {
    onlineMs += lengthTail;
  }
  const totalMs = windowEnd.getTime() - effectiveStart.getTime();
  if (totalMs <= 0) {
    return null;
  }
  return Math.round((onlineMs / totalMs) * 100 * 10) / 10;
};
