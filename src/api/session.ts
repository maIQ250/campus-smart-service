import { CampusApiClient } from './client';
import { ApiHttpError } from './errors';
import type { Session } from '../types/chatApi';

const EXPIRY_SKEW_MS = 30_000;

export class StudentSessionManager {
  private currentSession: Session | null = null;

  constructor(private readonly client: CampusApiClient) {}

  private isUsable(session: Session): boolean {
    const expiresAt = Date.parse(session.expires_at);
    return Number.isFinite(expiresAt) && expiresAt - EXPIRY_SKEW_MS > Date.now();
  }

  async start(force = false): Promise<Session> {
    if (!force && this.currentSession && this.isUsable(this.currentSession)) {
      return this.currentSession;
    }

    const session = await this.client.request<Session>('/api/v1/session', {
      method: 'POST',
    });

    if (session.role !== 'student') {
      throw new Error('后端返回了非学生角色会话');
    }

    this.currentSession = session;
    return session;
  }

  async getAccessToken(force = false): Promise<string> {
    const session = await this.start(force);
    return session.access_token;
  }

  async withSession<T>(
    operation: (accessToken: string) => Promise<T>,
  ): Promise<T> {
    const initialToken = await this.getAccessToken();

    try {
      return await operation(initialToken);
    } catch (error) {
      if (!(error instanceof ApiHttpError) || error.status !== 401) {
        throw error;
      }

      const renewedToken = await this.getAccessToken(true);
      return operation(renewedToken);
    }
  }

  async end(): Promise<void> {
    const session = this.currentSession;
    this.currentSession = null;

    if (!session) {
      return;
    }

    await this.client.request<void>('/api/v1/session', {
      method: 'DELETE',
      authToken: session.access_token,
      responseType: 'empty',
    });
  }
}
