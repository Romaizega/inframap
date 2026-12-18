import prisma from "../../lib/prisma";
import { isIP } from "node:net";
import { CreateDeviceDTO, UpdateDeviceDTO } from "./device_schema";
import { pingHost } from "../../utils/ping";
import { calculateUptime } from "../../utils/uptime";

export const createDevice = async (
  data: CreateDeviceDTO,
  organizationId: string,
) => {
  const location = await prisma.location.findFirst({
    where: {
      id: data.locationId,
      organizationId,
    },
  });
  if (!location) {
    throw new Error("Location not found");
  }
  return prisma.device.create({
    data: {
      ...data,
      status: data.status ?? "OFFLINE",
    },
  });
};

export const getDevices = async (organizationId: string) => {
  return prisma.device.findMany({
    where: {
      location: { organizationId },
    },
  });
};

export const updateDevice = async (
  data: UpdateDeviceDTO,
  id: string,
  organizationId: string,
) => {
  const device = await prisma.device.findFirst({
    where: {
      id,
      location: { organizationId },
    },
  });
  if (!device) {
    throw new Error("Device not found");
  }
  return prisma.device.update({
    where: { id },
    data: { ...data },
  });
};

export const getDeviceById = async (id: string, organizationId: string) => {
  const device = await prisma.device.findFirst({
    where: {
      id,
      location: { organizationId },
    },
    include: {
      photos: true,
    },
  });
  if (!device) {
    throw new Error("Device not found");
  }
  return device;
};

export const pingDeviceById = async (id: string, organizationId: string) => {
  const device = await prisma.device.findFirst({
    where: {
      id,
      location: { organizationId },
    },
  });
  if (!device) {
    throw new Error("Device not found");
  }
  if (device.ip_address === null) {
    throw new Error("Device has no IP address");
  }
  if (isIP(device.ip_address) === 0) {
    throw new Error("Invalid IP address");
  }
  return await pingHost(device.ip_address);
};

export const deleteDevice = async (id: string, organizationId: string) => {
  const device = await prisma.device.findFirst({
    where: {
      id,
      location: { organizationId },
    },
  });
  if (!device) {
    throw new Error("Device not found");
  }
  return prisma.device.delete({
    where: { id },
  });
};

export const getDeviceHistory = async (
  id: string,
  organizationId: string,
  hours: number,
) => {
  const device = await prisma.device.findFirst({
    where: {
      id,
      location: { organizationId },
    },
  });
  if (!device) {
    throw new Error("Device not found");
  }
  const now = new Date();
  const since = new Date(now.getTime() - hours * 60 * 60 * 1000);
  const logs = await prisma.statusLog.findMany({
    where: {
      deviceId: id,
      createdAt: { gte: since },
    },
    orderBy: { createdAt: "desc" },
  });
  const lastBefore = await prisma.statusLog.findFirst({
    where: {
      deviceId: id,
      createdAt: { lt: since },
    },
    orderBy: { createdAt: "desc" },
  });

  const initialStatus = lastBefore?.status ?? null;
  const uptime = calculateUptime(logs, initialStatus, since, now);
  return { uptime, logs };
};
