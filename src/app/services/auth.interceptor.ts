import { Injectable } from '@angular/core';
import {
  HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse
} from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AuthService } from './auth';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private auth: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const token = this.auth.getToken();


    const isAuthCall =
      req.url.includes('/users/login') ||
      (req.url.endsWith('/users') && req.method === 'POST');

    let authReq = req;

    if (token && !isAuthCall) {
      authReq = req.clone({
        setHeaders: { Authorization: token }
      });
    }

    return next.handle(authReq).pipe(
      tap((event) => {
        // Si el servidor devuelve un token nuevo, actualízalo
        if (event instanceof HttpResponse) {
          const newToken =
            event.headers.get('Authorization') ||
            event.headers.get('authorization');

          if (newToken) {
            const username = this.auth.getUsername() ?? '';
            this.auth.saveToken(newToken, username);
          }
        }
      })
    );
  }
}
