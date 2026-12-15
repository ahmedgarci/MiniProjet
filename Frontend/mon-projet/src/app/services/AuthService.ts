import { request } from "./helper/http";
import { tokenStore } from "./helper/tokenStorage";

export type User = { userId: string; email: string };
export type LoginResponse = User & { access_token: string };

export type LoginDto = { email: string; password: string };
export type RegisterDto = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
};

export const AuthService = {
  async login(dto: LoginDto): Promise<User> {
    const res = await request<LoginResponse>("/authentication/login", {
      method: "POST",
      body: JSON.stringify(dto),
    });

    tokenStore.set(res.access_token);
    return { userId: res.userId, email: res.email };
  },

  register(dto: RegisterDto) {
    return request<User>("/authentication/register", {
      method: "POST",
      body: JSON.stringify(dto),
    });
  },

  logout() {
    tokenStore.clear();
    window.location.href = "/login";
  },
};