
import { AuthService, LoginPayload } from './auth.service';

interface TokenResponse {
  accessToken: string;
  refreshToken: string;
}

export class TokenManager {
  private accessToken: string | null = null;
  private refreshToken: string | null = null;

  constructor(private readonly authService: AuthService) {}

  async login(credentials: LoginPayload): Promise<void> {
    const response = await this.authService.login(credentials);

    if (!response.ok()) {
      throw new Error(`Login failed: ${response.status()}`);
    }

    const data: TokenResponse = await response.json();

    if (!data.accessToken || !data.refreshToken) {
      throw new Error('Authentication tokens are missing');
    }

    this.accessToken = data.accessToken;
    this.refreshToken = data.refreshToken;
  }

  async refresh(): Promise<void> {
    if (!this.refreshToken) {
      throw new Error('Refresh token unavailable. Login first.');
    }

    const response = await this.authService.refreshAuthToken(
      this.refreshToken
    );

    if (!response.ok()) {
      throw new Error(`Token refresh failed: ${response.status()}`);
    }

    const data: TokenResponse = await response.json();

    if (!data.accessToken || !data.refreshToken) {
      throw new Error('Refreshed tokens are missing');
    }

    this.accessToken = data.accessToken;
    this.refreshToken = data.refreshToken;
  }

  getAccessToken(): string {
    if (!this.accessToken) {
      throw new Error('Access token unavailable. Login first.');
    }

    return this.accessToken;
  }

  getRefreshToken(): string {
    if (!this.refreshToken) {
      throw new Error('Refresh token unavailable. Login first.');
    }

    return this.refreshToken;
  }
}
