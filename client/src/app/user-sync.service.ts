import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AuthService } from './auth.service';

interface UserItem { kind: string; key: string; data: Record<string, string | number | boolean>; updatedAt?: string; }

@Injectable({ providedIn: 'root' })
export class UserSyncService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly baseUrl = 'http://localhost:5000/api/v1/me/items';

  private headers(): HttpHeaders {
    return new HttpHeaders({ Authorization: 'Bearer ' + (this.auth.token ?? '') });
  }

  private get(kind: string): Observable<UserItem[]> {
    if (!this.auth.token) return of([]);
    return this.http.get<{ data: UserItem[] }>(this.baseUrl + '/' + kind, { headers: this.headers() }).pipe(
      map(response => response.data ?? []),
      catchError(() => of([]))
    );
  }

  put(kind: string, key: string, data: Record<string, string | number | boolean>): void {
    if (!this.auth.token) return;
    this.http.put(this.baseUrl + '/' + kind + '/' + encodeURIComponent(key), { data }, { headers: this.headers() })
      .pipe(catchError(() => of(null))).subscribe();
  }

  remove(kind: string, key: string): void {
    if (!this.auth.token) return;
    this.http.delete(this.baseUrl + '/' + kind + '/' + encodeURIComponent(key), { headers: this.headers() })
      .pipe(catchError(() => of(null))).subscribe();
  }

  syncJourney(local: { savedAyahs: any[]; lastRead: any; notes: any[] }): Observable<{ savedAyahs: any[]; lastRead: any; notes: any[] }> {
    if (!this.auth.token) return of(local);
    return forkJoin({
      favorites: this.get('favorite'),
      reading: this.get('last-read'),
      notes: this.get('notes')
    }).pipe(map(remote => {
      const saved = new Map<string, any>();
      for (const item of local.savedAyahs ?? []) saved.set(item.surahNumber + ':' + item.ayahNumber, item);
      for (const item of remote.favorites) {
        const d = item.data ?? {};
        if (typeof d.surahNumber !== 'number' || typeof d.ayahNumber !== 'number') continue;
        const key = d.surahNumber + ':' + d.ayahNumber;
        const previous = saved.get(key);
        if (!previous || Date.parse(String(item.updatedAt ?? '')) >= Date.parse(String(previous.savedAt ?? ''))) {
          saved.set(key, { surahNumber: d.surahNumber, ayahNumber: d.ayahNumber, textUthmani: String(d.textUthmani ?? ''), savedAt: String(d.savedAt ?? item.updatedAt ?? new Date().toISOString()) });
        }
      }

      const noteMap = new Map<string, any>();
      for (const note of local.notes ?? []) noteMap.set(note.surahNumber + ':' + note.ayahNumber, note);
      for (const item of remote.notes) {
        const d = item.data ?? {};
        if (typeof d.surahNumber !== 'number' || typeof d.ayahNumber !== 'number' || typeof d.text !== 'string') continue;
        const key = d.surahNumber + ':' + d.ayahNumber;
        const previous = noteMap.get(key);
        if (!previous || Date.parse(String(item.updatedAt ?? '')) >= Date.parse(String(previous.updatedAt ?? ''))) {
          noteMap.set(key, { surahNumber: d.surahNumber, ayahNumber: d.ayahNumber, text: d.text, updatedAt: String(d.updatedAt ?? item.updatedAt ?? new Date().toISOString()) });
        }
      }

      const remoteRead = remote.reading.find(item => item.key === 'current')?.data;
      const lastRead = remoteRead && typeof remoteRead.surahNumber === 'number' && typeof remoteRead.ayahNumber === 'number'
        ? remoteRead : local.lastRead;
      return { savedAyahs: Array.from(saved.values()), lastRead, notes: Array.from(noteMap.values()) };
    }));
  }
}
