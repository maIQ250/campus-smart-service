import { CampusApiClient } from './client';
import { ApiHttpError } from './errors';
import type { Session } from '../types/chatApi';

const EXPIRY_SKEW_MS = 30_000;

export interface SessionRequestOptions {
  retryOnUnauthorized?: boolean;
}

export class StudentSessionManager {
  private currentSession: Session | null = null;
  private pendingStart: Promise<Session> | null = null;
  private readonly invalidationListeners = new Set<() => void>();

  constructor(private readonly client: CampusApiClient) {}

  onInvalidated(listener: () => void): () => void {
    this.invalidationListeners.add(listener);
    return () => {
      this.invalidationListeners.delete(listener);
    };
  }

  private isUsable(session: Session): boolean {
    const expiresAt = Date.parse(session.expires_at);
    return Number.isFinite(expiresAt) && expiresAt - EXPIRY_SKEW_MS > Date.now();
  }

  async start(force = false): Promise<Session> {
    if (this.pendingStart) {
      return this.pendingStart;
    }

    const expired =
      this.currentSession !== null && !this.isUsable(this.currentSession);
    if ((force || expired) && this.currentSession) {
      this.currentSession = null;
      this.notifyInvalidated();
    }
    if (!force && this.currentSession && this.isUsable(this.currentSession)) {
      return this.currentSession;
    }

    this.pendingStart = this.client
      .request<Session>('/api/v1/session', {
        method: 'POST',
      })
      .then((session) => {
        if (session.role !== 'student') {
          throw new Error('后端返回了非学生角色会话');
        }
        this.currentSession = session;
        return session;
      })
      .finally(() => {
        this.pendingStart = null;
      });

    return this.pendingStart;
  }

  async getAccessToken(force = false): Promise<string> {
    const session = await this.start(force);
    return session.access_token;
  }

  async withSession<T>(
    operation: (accessToken: string) => Promise<T>,
    options: SessionRequestOptions = {},
  ): Promise<T> {
    const accessToken = await this.getAccessToken();

    try {
      return await operation(accessToken);
    } catch (error) {
      if (!(error instanceof ApiHttpError) || error.status !== 401) {
        throw error;
      }

      const newerSession =
        this.currentSession &&
        this.currentSession.access_token !== accessToken &&
        this.isUsable(this.currentSession)
          ? this.currentSession
          : null;

      if (!options.retryOnUnauthorized) {
        if (!newerSession && this.currentSession?.access_token === accessToken) {
          this.currentSession = null;
          this.notifyInvalidated();
        }
        throw error;
      }

      const retryToken =
        newerSession?.access_token ??
        (await this.getAccessToken(
          this.currentSession?.access_token === accessToken ||
            this.currentSession === null,
        ));

      try {
        return await operation(retryToken);
      } catch (retryError) {
        if (retryError instanceof ApiHttpError && retryError.status === 401) {
          this.currentSession = null;
          this.notifyInvalidated();
        }
        throw retryError;
      }
    }
  }

  async end(): Promise<void> {
    const session = this.currentSession;
    this.currentSession = null;

    if (!session) {
      this.notifyInvalidated();
      return;
    }

    try {
      await this.client.request<void>('/api/v1/session', {
        method: 'DELETE',
        authToken: session.access_token,
        responseType: 'empty',
      });
    } finally {
      this.notifyInvalidated();
    }
  }

  private notifyInvalidated(): void {
    for (const listener of this.invalidationListeners) {
      listener();
    }
  }
}
