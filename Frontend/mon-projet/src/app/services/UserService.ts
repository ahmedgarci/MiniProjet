import { request } from "./helper/http";

export type Role = { id: string; name: string };

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt?: string;
  role: Role;
};

const id = encodeURIComponent;

export const UserService = {
  findAll: () => request<User[]>("/users"),

  updateRole: (userId: string, roleId: string) =>
    request<User>(`/users/${id(userId)}/role`, {
      method: "PATCH",
      body: JSON.stringify({ roleId }),
    }),

  remove: (userId: string) => request<void>(`/users/${id(userId)}`, { method: "DELETE" }),
};

export const RoleService = {
  findAll: () => request<Role[]>("/roles"),
};