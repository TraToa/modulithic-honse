import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AccessTokenStore } from '../auth/access-token-store';
import { AppConfigService } from '../config/app-config';

export const API_VERSION = '1';

const isApiRequest = (url: string) => url === '/api' || url.startsWith('/api/');

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!isApiRequest(req.url)) {
    return next(req);
  }
  const tokens = inject(AccessTokenStore);
  const token = tokens.current();
  const authorized = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
  return next(authorized).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        tokens.clear();
      }
      return throwError(() => error);
    }),
  );
};

export const apiRequestInterceptor: HttpInterceptorFn = (req, next) => {
  if (!isApiRequest(req.url)) {
    return next(req);
  }
  const baseUrl = inject(AppConfigService).apiBaseUrl;
  return next(
    req.clone({
      url: baseUrl + req.url,
      setHeaders: { 'API-Version': API_VERSION },
    }),
  );
};
