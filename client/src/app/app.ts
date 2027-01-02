import { afterNextRender, Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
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
    // Read browser storage after the first render to keep the SSR and
    // hydration markup consistent.
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      try {
        this.darkMode.set(localStorage.getItem(this.themeStorageKey) === 'dark');
      } catch {
        // Keep the default light theme when browser storage is unavailable.
      }
    });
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
