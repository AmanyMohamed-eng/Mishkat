import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface SavedAyah {
  surahNumber: number;
  ayahNumber: number;
  textUthmani: string;
  savedAt: string;
}

@Injectable({ providedIn: 'root' })
export class JourneyStorageService {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly key = 'mishkat-journey-v1';

  private read(): any {
    if (!this.browser) return { savedAyahs: [], lastRead: null, notes: [] };
    try { return JSON.parse(localStorage.getItem(this.key) || '{"savedAyahs":[],"lastRead":null,"notes":[]}'); }
    catch { return { savedAyahs: [], lastRead: null, notes: [] }; }
  }
  private write(value: any): void {
    if (this.browser) localStorage.setItem(this.key, JSON.stringify(value));
  }
  getSavedAyahs(): SavedAyah[] { return this.read().savedAyahs ?? []; }
  isAyahSaved(surahNumber: number, ayahNumber: number): boolean {
    return this.getSavedAyahs().some(x => x.surahNumber === surahNumber && x.ayahNumber === ayahNumber);
  }
  toggleAyah(ayah: Omit<SavedAyah, 'savedAt'>): boolean {
    const state = this.read();
    const index = state.savedAyahs.findIndex((x: SavedAyah) => x.surahNumber === ayah.surahNumber && x.ayahNumber === ayah.ayahNumber);
    if (index >= 0) { state.savedAyahs.splice(index, 1); this.write(state); return false; }
    state.savedAyahs.unshift({ ...ayah, savedAt: new Date().toISOString() });
    this.write(state);
    return true;
  }
  saveLastRead(surahNumber: number, ayahNumber = 1): void {
    const state = this.read();
    state.lastRead = { surahNumber, ayahNumber, updatedAt: new Date().toISOString() };
    this.write(state);
  }
  getLastRead(): { surahNumber: number; ayahNumber: number } | null { return this.read().lastRead ?? null; }
  getNote(surahNumber: number, ayahNumber: number): string {
    return this.read().notes?.find((x: any) => x.surahNumber === surahNumber && x.ayahNumber === ayahNumber)?.text ?? "";
  }
  saveNote(surahNumber: number, ayahNumber: number, text: string): void {
    const state = this.read();
    state.notes = state.notes ?? [];
    state.notes = state.notes.filter((x: any) => x.surahNumber !== surahNumber || x.ayahNumber !== ayahNumber);
    if (text.trim()) state.notes.unshift({ surahNumber, ayahNumber, text: text.trim(), updatedAt: new Date().toISOString() });
    this.write(state);
  }
  removeSavedAyah(surahNumber: number, ayahNumber: number): void {
    const state = this.read();
    state.savedAyahs = state.savedAyahs.filter((x: SavedAyah) => x.surahNumber !== surahNumber || x.ayahNumber !== ayahNumber);
    this.write(state);
  }
}
