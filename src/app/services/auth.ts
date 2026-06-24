import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'http://wd.etsisi.upm.es:10000';

  constructor(private http: HttpClient) {}

  saveToken(token: string, username: string): void {
    if (token) {
      localStorage.setItem('authToken', token);
      localStorage.setItem('username', username);
    }
  }

  getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  getUsername(): string | null {
    return localStorage.getItem('username');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    localStorage.removeItem('authToken');
    localStorage.removeItem('username');
  }

  login(credentials: { login: string; password: string }): Observable<any> {
    const params = new HttpParams()
      .set('username', credentials.login)
      .set('password', credentials.password);

    return this.http.get(`${this.apiUrl}/users/login`, {
      params,
      observe: 'response'
    }).pipe(
      tap((res: any) => {
        const tokenFromHeader =
          res.headers.get('Authorization') || res.headers.get('authorization');

        const tokenFromBody =
          typeof res.body === 'string' ? res.body : '';

        const token = (tokenFromHeader || tokenFromBody).trim();

        if (token) {
          this.saveToken(token, credentials.login);
        }
      })
    );
  }

  checkUserExists(username: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/users/${username}`);
  }

  register(userData: any): Observable<any> {
    const body = new URLSearchParams();
    body.set('username', userData.username);
    body.set('password', userData.password);
    body.set('email', userData.email);

    return this.http.post(`${this.apiUrl}/users`, body.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json'
      }
    });
  }
}
