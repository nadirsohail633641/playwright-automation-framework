
import { APIRequestContext, APIResponse } from '@playwright/test';

export class PostService {
  constructor(private readonly api: APIRequestContext) {}

  async getAllPosts(): Promise<APIResponse> {
    return this.api.get('/posts');
  }

  async getPostById(id: number): Promise<APIResponse> {
    return this.api.get(`/posts/${id}`);
  }

  async createPost(data: {
    title: string;
    body: string;
    userId: number;
  }): Promise<APIResponse> {
    return this.api.post('/posts', {
      data,
    });
  }
}
