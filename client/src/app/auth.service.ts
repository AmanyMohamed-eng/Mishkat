import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';

export interface AuthUser { id: string; name: string; email: string; role: string; }
interface AuthResponse { success: boolean; data: { user: AuthUser; accessToken: string }; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:5000/api/v1/auth';
  private readonly tokenKey = 'mishkat-access-token';
  private readonly userKey = 'mishkat-user';
  readonly user = signal<AuthUser | null>(this.readUser());
  readonly isAuthenticated = signal(this.readToken() !== null);

  get token(): string | null { return this.readToken(); }

  login(email: string, password: string) {
    return this.http.post<AuthResponse>(this.baseUrl + '/login', { email, password }).pipe(tap(response => this.persist(response.data)));
  }

  register(name: string, email: string, password: string) {
    return this.http.post<AuthResponse>(this.baseUrl + '/register', { name, email, password }).pipe(tap(response => this.persist(response.data)));
  }

  logout(): void {
    try {
      localStorage.removeItem(this.tokenKey);
      localStorage.removeItem(this.userKey);
    } catch { /* Storage may be disabled; clear in-memory state regardless. */ }
    this.user.set(null);
    this.isAuthenticated.set(false);
  }

  private persist(data: AuthResponse['data']): void {
    try {
      localStorage.setItem(this.tokenKey, data.accessToken);
      localStorage.setItem(this.userKey, JSON.stringify(data.user));
    } catch { /* The session remains available in memory for this tab. */ }
    this.user.set(data.user);
    this.isAuthenticated.set(true);
  }

  private readToken(): string | null {
    try { return typeof localStorage === 'undefined' ? null : localStorage.getItem(this.tokenKey); }
    catch { return null; }
  }

  private readUser(): AuthUser | null {
    try {
      const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(this.userKey);
      return raw ? JSON.parse(raw) as AuthUser : null;
    } catch { return null; }
  }
}
