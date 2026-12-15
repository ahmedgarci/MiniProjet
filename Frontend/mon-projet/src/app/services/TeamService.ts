// src/app/services/TeamService.ts
import { request } from "./helper/http";

export type CreateTeamDto = {
  name: string;
  projectId: string;
};
export type UpdateTeamDto = Partial<CreateTeamDto>;

export type Team = CreateTeamDto & {
  id: string;
  projectName?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type TeamMember = {
  id: string;
  firstName?: string;
  lastName?: string;
  email: string;
};

const id = encodeURIComponent;

export const TeamService = {
  create: (dto: CreateTeamDto) =>
    request<Team>("/teams", { method: "POST", body: JSON.stringify(dto) }),

  findAll: (projectId?: string) =>
    request<Team[]>(projectId ? `/teams?projectId=${id(projectId)}` : "/teams"),

  findOne: (teamId: string) => request<Team>(`/teams/${id(teamId)}`),

  update: (teamId: string, dto: UpdateTeamDto) =>
    request<Team>(`/teams/${id(teamId)}`, { method: "PATCH", body: JSON.stringify(dto) }),

  remove: (teamId: string) => request<void>(`/teams/${id(teamId)}`, { method: "DELETE" }),

  getMembers: (teamId: string) => request<TeamMember[]>(`/teams/${id(teamId)}/members`),

  addMember: (teamId: string, userId: string) =>
    request<void>(`/teams/${id(teamId)}/members/${id(userId)}`, { method: "POST" }),

  removeMember: (teamId: string, userId: string) =>
    request<void>(`/teams/${id(teamId)}/members/${id(userId)}`, { method: "DELETE" }),
};