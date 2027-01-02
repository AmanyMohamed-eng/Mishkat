import { isPlatformBrowser } from '@angular/common';
import { Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { DhikrReminderComponent } from './dhikr-reminder.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, DhikrReminderComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly themeStorageKey = 'mishkat-theme';
  protected readonly darkMode = signal(false);

  constructor() {
    if (!isPlatformBrowser(this.platformId)) return;

    try {
      const savedTheme = localStorage.getItem(this.themeStorageKey);
      this.darkMode.set(savedTheme === 'dark');
    } catch {
      // Keep the default light theme when browser storage is unavailable.
    }
  }

  protected toggleTheme(): void {
    const nextIsDark = !this.darkMode();
    this.darkMode.set(nextIsDark);

    if (!isPlatformBrowser(this.platformId)) return;
    try {
      localStorage.setItem(this.themeStorageKey, nextIsDark ? 'dark' : 'light');
    } catch {
      // Theme switching remains available for the current session.
    }
  }
}
