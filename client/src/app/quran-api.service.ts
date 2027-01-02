import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Surah {
  surahNumber: number;
  nameArabic: string;
  nameEnglish: string;
  revelationType: 'Meccan' | 'Medinan';
  totalAyahs: number;
  revelationOrder: number;
  hasBasmala: boolean;
}

export interface Ayah {
  surahNumber: number;
  ayahNumber: number;
  textUthmani: string;
  textSimple?: string;
  juz?: number;
  page?: number;
  sajda: boolean;
}

export interface Tafsir {
  sourceName: string;
  author: string;
  text: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  results?: number;
}

@Injectable({ providedIn: 'root' })
export class QuranApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:5000/api/v1/quran';

  getSurahs(): Observable<ApiResponse<Surah[]>> {
    return this.http.get<ApiResponse<Surah[]>>(`${this.baseUrl}/surahs`);
  }

  getSurah(number: number): Observable<ApiResponse<Surah & { basmala: string | null; ayahs: Ayah[] }>> {
    return this.http.get<ApiResponse<Surah & { basmala: string | null; ayahs: Ayah[] }>>(`${this.baseUrl}/surahs/${number}`);
  }

  search(query: string): Observable<{ success: boolean; data: Ayah[]; pagination: { total: number; page: number; totalPages: number } }> {
    const params = new HttpParams().set('query', query).set('page', '1').set('limit', '30');
    return this.http.get<{ success: boolean; data: Ayah[]; pagination: { total: number; page: number; totalPages: number } }>(`${this.baseUrl}/search`, { params });
  }

  getAyahTafsir(surahNumber: number, ayahNumber: number): Observable<ApiResponse<Tafsir[]>> {
    return this.http.get<ApiResponse<Tafsir[]>>(`${this.baseUrl}/surahs/${surahNumber}/ayahs/${ayahNumber}/tafsir`);
  }
}
