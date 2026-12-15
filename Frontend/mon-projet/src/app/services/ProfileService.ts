import { request } from "./helper/http";

export type Profile = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  createdAt: string;
};

export const ProfileService = {
  get: () => request<Profile>("/profile"),

  update: (dto: { firstName?: string; lastName?: string }) =>
    request<Profile>("/profile", { method: "PATCH", body: JSON.stringify(dto) }),

  changePassword: (currentPassword: string, newPassword: string) =>
    request<void>("/profile/password", {
      method: "PATCH",
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
};