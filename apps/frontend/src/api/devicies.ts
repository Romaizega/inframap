import api from "./axios";

 export type DeviceStatus = "ONLINE" | "OFFLINE" | "DEGRADED";

interface UpdateDeviceDTO {
  name?: string
  type?: string
  status?: string
  ip_address?: string
  mac_address?: string
  manufacturer?: string
  model?: string
  serialNumber?: string
  description?: string
  locationId?: string
}

interface PingResult {
    reachable: boolean
    output: string
}

export interface StatusLog {
  id: string;
  deviceId: string;
  status: DeviceStatus;
  createdAt: string;
}

export interface DeviceHistory {
  uptime: number | null;
  logs: StatusLog[];
}


export const getDevices = async () => {
    const result = await api.get('/devices')
    return result.data
}

export const getDeviceById = async (id: string) => {
    const result = await api.get(`/devices/${id}`)
    return result.data
}

export const pingDeviceById = async (id: string) => {
    const result = await api.get<PingResult>(`/devices/${id}/ping`)
    return result.data
}

export const uptimeDevice = async (id: string, hours: number = 24) => {
    const result =  await api.get<DeviceHistory>(`/devices/${id}/history`, {params: {hours}})
    return result.data
}

export const createDevice = async (data: {
    name: string
    type: string
    locationId:string
    ip_address?: string
}) => {
    const result = await api.post('/devices/create-device', data)
    return result.data
}


export const updateDevice = async (id: string, data: UpdateDeviceDTO) => {
    const result = await api.patch(`/devices/${id}`, data)
    return result.data
}

export const deleteDevice = async (id: string) => {
    const result = await api.delete(`/devices/${id}`)
    return result.data
}

export const uploadDEvicePhoto = async (id: string, file: File) => {
    const formData = new FormData()
    formData.append('file', file)
    const result = await api.post(`/devices/${id}/photos`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    })
    return result.data
}

export const deletePhotoDEvice = async (deviceId: string, photoId: string) => {
    const result = await api.delete(`/devices/${deviceId}/photos/${photoId}`)
    return result.data
}