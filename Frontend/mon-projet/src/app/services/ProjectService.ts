// ProjectService.ts

import { request } from "./helper/http";

export type CreateProjectDto = {
  name: string;
  description: string;
};

export type UpdateProjectDto = Partial<CreateProjectDto>;

export type Project = CreateProjectDto & {
  id: string;
  createdAt?: string;
  updatedAt?: string;
};

const projectPath = (id: string) => `/projects/${encodeURIComponent(id)}`;

export const ProjectService = {
  create(dto: CreateProjectDto) {
    return request<Project>("/projects", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  },

  findAll() {
    return request<Project[]>("/projects");
  },

  findOne(id: string) {
    return request<Project>(projectPath(id));
  },

  update(id: string, dto: UpdateProjectDto) {
    return request<Project>(projectPath(id), {
      method: "PATCH",
      body: JSON.stringify(dto),
    });
  },

  remove(id: string) {
    return request<void>(projectPath(id), { method: "DELETE" });
  },
};