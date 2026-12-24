import { Injectable } from '@angular/core';

export interface AppConfig {
  apiBaseUrl: string;
}

const DEFAULT_CONFIG: AppConfig = { apiBaseUrl: '' };

@Injectable({ providedIn: 'root' })
export class AppConfigService {
  private config: AppConfig = DEFAULT_CONFIG;

  get apiBaseUrl(): string {
    return this.config.apiBaseUrl;
  }

  async load(): Promise<void> {
    // Relative to <base href>, so it also works when the app is served from a sub-path.
    const response = await fetch('config.json', { cache: 'no-store' });
    if (!response.ok) {
      throw new Error(`Cannot load config.json (HTTP ${response.status})`);
    }
    const loaded = (await response.json()) as Partial<AppConfig>;
    this.config = {
      ...DEFAULT_CONFIG,
      ...loaded,
      apiBaseUrl: stripTrailingSlashes(loaded.apiBaseUrl ?? ''),
    };
  }
}

function stripTrailingSlashes(url: string): string {
  let end = url.length;
  while (url.charAt(end - 1) === '/') {
    end--;
  }
  return url.slice(0, end);
}
