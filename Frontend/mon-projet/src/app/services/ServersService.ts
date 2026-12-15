import { request } from "./helper/http";

export type CreateServerDto = {
  name: string;
  provider: string;
  region: string;
  cpu: number;
  ram: number;
  storage: number;
  ipAddress: string;
  status?: string;
  projectId: string;
};

export type UpdateServerDto = Partial<CreateServerDto>;

export type Server = CreateServerDto & {
  id: string;
  createdAt?: string;
  updatedAt?: string;
};

const serverPath = (id: string) => `/servers/${encodeURIComponent(id)}`;

export class ServerService {
  static create(dto: CreateServerDto) {
    return request<Server>("/servers", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  }

  static findAll() {
    return request<Server[]>("/servers");
  }

  static findOne(id: string) {
    return request<Server>(serverPath(id));
  }

  static update(id: string, dto: UpdateServerDto) {
    return request<Server>(serverPath(id), {
      method: "PATCH",
      body: JSON.stringify(dto),
    });
  }

  static remove(id: string) {
    return request<void>(serverPath(id), { method: "DELETE" });
  }
}