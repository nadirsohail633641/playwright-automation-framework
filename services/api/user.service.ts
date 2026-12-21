
import { APIRequestContext, APIResponse } from '@playwright/test';

export class UserService {
  constructor(private readonly api: APIRequestContext) {}

  async getAllUsers(): Promise<APIResponse> {
    return this.api.get('/users');
  }

  async getUserById(id: number): Promise<APIResponse> {
    return this.api.get(`/users/${id}`);
  }
}
