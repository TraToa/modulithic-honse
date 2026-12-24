import { Injectable, computed, signal } from '@angular/core';

export interface AccessToken {
  value: string;
  expiresAt: Date;
}

@Injectable({ providedIn: 'root' })
export class AccessTokenStore {
  private readonly token = signal<AccessToken | null>(null);

  readonly isAuthenticated = computed(() => this.token() !== null);

  /** The token to send, or null when there is none, or it has expired. */
  current(now: Date = new Date()): string | null {
    const token = this.token();
    return token && token.expiresAt > now ? token.value : null;
  }

  set(token: AccessToken): void {
    this.token.set(token);
  }

  clear(): void {
    this.token.set(null);
  }
}
