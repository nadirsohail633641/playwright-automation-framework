
import { APIRequestContext, APIResponse } from '@playwright/test';

export interface PostPayload {
  title: string;
  body: string;
  userId: number;
}

export class PostService {
  constructor(private readonly api: APIRequestContext) {}

  // GET: Retrieve all posts
  async getAllPosts(): Promise<APIResponse> {
    return this.api.get('/posts');
  }

  // GET: Retrieve post by ID
  async getPostById(id: number): Promise<APIResponse> {
    return this.api.get(`/posts/${id}`);
  }

  // POST: Create a new post
  async createPost(data: PostPayload): Promise<APIResponse> {
    return this.api.post('/posts', {
      data,
    });
  }

  // PUT: Replace an existing post
  async updatePost(id: number, data: PostPayload): Promise<APIResponse> {
    return this.api.put(`/posts/${id}`, {
      data,
    });
  }

  // PATCH: Partially update a post
  async patchPost(
    id: number,
    data: Partial<PostPayload>
  ): Promise<APIResponse> {
    return this.api.patch(`/posts/${id}`, {
      data,
    });
  }

  // DELETE: Delete a post
  async deletePost(id: number): Promise<APIResponse> {
    return this.api.delete(`/posts/${id}`);
  }
}
