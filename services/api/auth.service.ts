
import { APIRequestContext, APIResponse } from '@playwright/test';

export interface LoginPayload {
  username: string;
  password: string;
  expiresInMins?: number;
}

export class AuthService {
  constructor(private readonly api: APIRequestContext) {}

  async login(data: LoginPayload): Promise<APIResponse> {
    return this.api.post('/auth/login', {
      data,
    });
  }

  async getCurrentUser(token: string): Promise<APIResponse> {
    return this.api.get('/auth/me', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async refreshAuthToken(
    refreshToken: string,
    expiresInMins: number = 30
  ): Promise<APIResponse> {
    return this.api.post('/auth/refresh', {
      data: {
        refreshToken,
        expiresInMins,
      },
    });
  }
}
