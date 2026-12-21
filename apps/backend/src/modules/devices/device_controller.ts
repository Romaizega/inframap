import { FastifyRequest, FastifyReply } from "fastify";
import { CreateDeviceDTO, UpdateDeviceDTO } from "./device_schema";
import {
  createDevice,
  updateDevice,
  getDeviceById,
  getDevices,
  deleteDevice,
  pingDeviceById,
  getDeviceHistory,
} from "./device_service";
import { Prisma } from "../../generated/prisma";

export const createDeviceController = async (
  request: FastifyRequest<{ Body: CreateDeviceDTO }>,
  reply: FastifyReply,
) => {
  try {
    const req = request.body;
    const orgId = request.user.organizationId;
    const newDevice = await createDevice(req, orgId);
    return reply.status(201).send(newDevice);
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Location not found") {
      return reply.status(404).send({ message: error.message });
    }
    request.log.error(error);
    return reply.status(500).send({ message: "Server error" });
  }
};

export const getDevicesController = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    console.log("gevicedcontroller called");
    const orgId = request.user.organizationId;
    const devices = await getDevices(orgId);
    return reply.status(200).send(devices);
  } catch (error: unknown) {
    request.log.error(error);
    return reply.status(500).send({ message: "Server error" });
  }
};

export const getDeviceByIdController = async (
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) => {
  try {
    const { id } = request.params;
    const orgId = request.user.organizationId;
    const deviceById = await getDeviceById(id, orgId);
    return reply.status(200).send(deviceById);
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Device not found") {
      return reply.status(404).send({ message: error.message });
    }
    request.log.error(error);
    return reply.status(500).send({ message: "Server error" });
  }
};

export const updateDeviceController = async (
  request: FastifyRequest<{ Params: { id: string }; Body: UpdateDeviceDTO }>,
  reply: FastifyReply,
) => {
  try {
    const { id } = request.params;
    const orgId = request.user.organizationId;
    const req = request.body;
    const updateOldDevice = await updateDevice(req, id, orgId);
    return reply.status(200).send(updateOldDevice);
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Device not found") {
      return reply.status(404).send({ message: error.message });
    }
    request.log.error(error);
    return reply.status(500).send({ message: "Server error" });
  }
};

export const deleteDeviceController = async (
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) => {
  try {
    const { id } = request.params;
    const orgId = request.user.organizationId;
    const delDevice = await deleteDevice(id, orgId);
    return reply
      .status(200)
      .send({ message: "Device deleted", name: delDevice.name });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Device not found") {
      return reply.status(404).send({ message: error.message });
    }
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      return reply
        .status(409)
        .send({
          message:
            "Device has related records (maintenance logs or photos) and cannot be deleted",
        });
    }
    request.log.error(error);
    return reply.status(500).send({ message: "Server error" });
  }
};

export const pingDeviceByIdController = async (
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
) => {
  try {
    const { id } = request.params;
    const orgId = request.user.organizationId;
    const pingById = await pingDeviceById(id, orgId);
    return reply.status(200).send(pingById);
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Device not found") {
      return reply.status(404).send({ message: error.message });
    }
    if (
      error instanceof Error &&
      (error.message === "Device has no IP address" ||
        error.message === "Invalid IP address")
    ) {
      return reply.status(400).send({ message: error.message });
    }
    request.log.error(error);
    return reply.status(500).send({ message: "Server error" });
  }
};

export const getHistoryDeviceController = async (
  request: FastifyRequest<{
    Params: { id: string };
    Querystring: { hours?: string };
  }>,
  reply: FastifyReply,
) => {
  try {
    const { id } = request.params;
    const orgId = request.user.organizationId;
    const hours = Number(request.query.hours ?? 24);
    if (!Number.isFinite(hours) || hours < 1 || hours > 720) {
      return reply
        .status(400)
        .send({ message: "Hours must be a number between 1 and 720" });
    }
    const deviceHistroy = await getDeviceHistory(id, orgId, hours);
    return reply.status(200).send(deviceHistroy);
  } catch (error: unknown) {
    if (error instanceof Error && error.message === "Device not found") {
      return reply.status(404).send({ message: error.message });
    }
    request.log.error(error);
    return reply.status(500).send({ message: "Server error" });
  }
};
