import {
  HttpClient,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AccessTokenStore } from '../auth/access-token-store';
import { AppConfigService } from '../config/app-config';
import { API_VERSION, apiRequestInterceptor, authInterceptor } from './api-interceptors';

describe('API interceptors', () => {
  let http: HttpClient;
  let server: HttpTestingController;
  let tokens: AccessTokenStore;
  let baseUrl: string;

  beforeEach(() => {
    baseUrl = '';
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor, apiRequestInterceptor])),
        provideHttpClientTesting(),
        {
          provide: AppConfigService,
          useValue: {
            get apiBaseUrl() {
              return baseUrl;
            },
          },
        },
      ],
    });
    http = TestBed.inject(HttpClient);
    server = TestBed.inject(HttpTestingController);
    tokens = TestBed.inject(AccessTokenStore);
  });

  afterEach(() => server.verify());

  const inOneHour = () => new Date(Date.now() + 3_600_000);

  it('keeps relative API URLs when no base URL is configured', () => {
    http.get('/api/orders').subscribe();
    const req = server.expectOne('/api/orders');
    expect(req.request.headers.get('API-Version')).toBe(API_VERSION);
    req.flush([]);
  });

  it('prefixes API URLs with the configured base URL', () => {
    baseUrl = 'https://api.example.com';
    http.get('/api/orders').subscribe();
    const req = server.expectOne(() => true);
    expect(req.request.url).toBe('https://api.example.com/api/orders');
    req.flush([]);
  });

  it('adds the bearer token when one is stored', () => {
    tokens.set({ value: 'abc', expiresAt: inOneHour() });
    http.get('/api/orders').subscribe();
    const req = server.expectOne('/api/orders');
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc');
    req.flush([]);
  });

  it('sends no token once it has expired', () => {
    tokens.set({ value: 'abc', expiresAt: new Date(Date.now() - 1000) });
    http.get('/api/orders').subscribe();
    const req = server.expectOne('/api/orders');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
  });

  it('clears the token when the server answers 401', () => {
    tokens.set({ value: 'abc', expiresAt: inOneHour() });
    http.get('/api/orders').subscribe({ error: () => undefined });
    server.expectOne('/api/orders').flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(tokens.isAuthenticated()).toBe(false);
  });

  it('keeps the token and passes the error on when the server answers another error', () => {
    tokens.set({ value: 'abc', expiresAt: inOneHour() });
    let status: number | undefined;
    http.get('/api/orders').subscribe({ error: (e: HttpErrorResponse) => (status = e.status) });
    server.expectOne('/api/orders').flush(null, { status: 500, statusText: 'Server Error' });
    expect(status).toBe(500);
    expect(tokens.isAuthenticated()).toBe(true);
  });

  it('leaves non-API requests untouched', () => {
    baseUrl = 'https://api.example.com';
    tokens.set({ value: 'abc', expiresAt: inOneHour() });
    http.get('/assets/i18n/en.json').subscribe();
    const req = server.expectOne('/assets/i18n/en.json');
    expect(req.request.headers.has('Authorization')).toBe(false);
    expect(req.request.headers.has('API-Version')).toBe(false);
    req.flush({});
  });
});
