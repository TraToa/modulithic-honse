import { TestBed } from '@angular/core/testing';
import { AppConfigService } from './app-config';

describe('AppConfigService', () => {
  const respondWith = (body: unknown, status = 200) =>
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response(JSON.stringify(body), { status }));

  afterEach(() => vi.restoreAllMocks());

  it('defaults to same-origin before loading', () => {
    expect(TestBed.inject(AppConfigService).apiBaseUrl).toBe('');
  });

  it.each([
    ['https://api.example.com', 'https://api.example.com'],
    ['https://api.example.com/', 'https://api.example.com'],
    ['https://api.example.com/base///', 'https://api.example.com/base'],
    ['///', ''],
  ])('reads apiBaseUrl %s from config.json as "%s"', async (apiBaseUrl, expected) => {
    respondWith({ apiBaseUrl });
    const config = TestBed.inject(AppConfigService);
    await config.load();
    expect(config.apiBaseUrl).toBe(expected);
  });

  it('stays same-origin when config.json has no apiBaseUrl', async () => {
    respondWith({});
    const config = TestBed.inject(AppConfigService);
    await config.load();
    expect(config.apiBaseUrl).toBe('');
  });

  it('fails startup when config.json is missing', async () => {
    respondWith({}, 404);
    await expect(TestBed.inject(AppConfigService).load()).rejects.toThrow(/config\.json/);
  });
});
