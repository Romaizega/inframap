import prisma from "../../lib/prisma";
import { isIP } from "node:net";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { CreateDeviceDTO, UpdateDeviceDTO } from "./device_schema";

const execFileAsync = promisify(execFile);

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
      location: {organizationId},
    }
  })
  if(!device) {
    throw new Error("Device not found")
  }
  if(device.ip_address === null){
    throw new Error ("Device has no IP address")
  }
  if(isIP(device.ip_address) === 0) {
    throw new Error ("Invalid IP address")
  }
  try {
   const {stdout} = await execFileAsync("ping", ["-c", "4", "-W", "2", device.ip_address]);

  return { reachable: true, output: stdout };
} catch (error) {
  if (error instanceof Error && "code" in error && error.code === "ENOENT") {
    throw error;
  }
  let output = ""
  if(error instanceof Error && "stdout" in error && typeof error.stdout === "string") {
    output =error.stdout
  }
  return { reachable: false, output };
}
}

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
