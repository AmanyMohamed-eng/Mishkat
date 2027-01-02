import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from './auth.service';
import { UserSyncService } from './user-sync.service';
import { JourneyStorageService } from './journey-storage.service';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <section class="auth-page" dir="rtl">
      <div class="auth-card">
        <span class="auth-mark">مِ</span>
        <p class="eyebrow">مِشكاة · مساحتك الشخصية</p>
        <h1>{{ isRegister() ? 'أنشئ حسابك' : 'مرحبًا بعودتك' }}</h1>
        <p class="intro">احفظ موضع قراءتك وملاحظاتك ومفضلاتك لتجدها معك على أجهزتك.</p>
        <form (ngSubmit)="submit()">
          @if (isRegister()) {
            <label>الاسم<input name="name" [(ngModel)]="name" required minlength="2" maxlength="100" autocomplete="name" placeholder="اسمك" /></label>
          }
          <label>البريد الإلكتروني<input name="email" type="email" [(ngModel)]="email" required email autocomplete="email" placeholder="name@example.com" /></label>
          <label>كلمة المرور<input name="password" type="password" [(ngModel)]="password" required [minlength]="isRegister() ? 8 : 1" autocomplete="current-password" placeholder="••••••••" /></label>
          @if (error()) { <p class="form-error" role="alert">{{ error() }}</p> }
          @if (message()) { <p class="form-message" role="status">{{ message() }}</p> }
          <button type="submit" [disabled]="loading()">{{ loading() ? 'جارٍ التنفيذ...' : (isRegister() ? 'إنشاء الحساب' : 'تسجيل الدخول') }}</button>
        </form>
        <button class="mode-switch" type="button" (click)="switchMode()">{{ isRegister() ? 'لديك حساب؟ سجّل الدخول' : 'ليس لديك حساب؟ أنشئ حسابًا جديدًا' }}</button>
        <a class="back-link" routerLink="/">العودة إلى الرئيسية</a>
      </div>
    </section>
  `,
  styles: [`
    :host{display:block;color:var(--text)}.auth-page{min-height:65vh;display:grid;place-items:center;padding:22px 12px}
    .auth-card{width:min(100%,460px);padding:34px;border:1px solid var(--line);border-radius:23px;background:var(--surface);box-shadow:0 18px 50px #38243c12;display:grid;gap:12px}
    .auth-mark{width:52px;height:52px;display:grid;place-items:center;border-radius:17px 17px 5px 17px;background:linear-gradient(145deg,var(--accent),var(--accent-strong));color:white;font:30px 'Amiri',serif}
    .eyebrow{font-size:11px;color:var(--accent);margin:7px 0 0}.auth-card h1{font:700 31px 'Amiri',serif;margin:0}.intro{font-size:12px;line-height:1.9;color:var(--muted);margin:0 0 5px}
    form{display:grid;gap:13px}label{display:grid;gap:7px;font-size:11px;color:var(--muted)}input{width:100%;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;padding:12px;background:var(--bg);color:var(--text);font:inherit;outline:none}input:focus{border-color:var(--accent)}
    form button{border:0;border-radius:10px;padding:13px;background:var(--accent-strong);color:white;font:inherit;font-weight:700;cursor:pointer}form button:disabled{opacity:.6;cursor:wait}
    .mode-switch,.back-link{border:0;background:transparent;color:var(--accent);font:inherit;font-size:11px;text-align:center;text-decoration:none;cursor:pointer;padding:5px}
    .form-error,.form-message{font-size:11px;margin:0}.form-error{color:#c45b68}.form-message{color:#3b9870}
    @media(max-width:480px){.auth-card{padding:24px 19px}}
  `]
})
export class AuthPageComponent {
  private readonly auth = inject(AuthService);
  private readonly sync = inject(UserSyncService);
  private readonly journey = inject(JourneyStorageService);
  private readonly router = inject(Router);
  protected readonly isRegister = signal(false);
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly message = signal('');
  protected name = '';
  protected email = '';
  protected password = '';

  protected switchMode(): void {
    this.isRegister.update(value => !value);
    this.error.set('');
    this.message.set('');
  }

  protected submit(): void {
    this.error.set('');
    this.message.set('');
    if (this.loading()) return;
    this.loading.set(true);
    const request = this.isRegister()
      ? this.auth.register(this.name.trim(), this.email.trim(), this.password)
      : this.auth.login(this.email.trim(), this.password);

    request.subscribe({
      next: () => {
        this.sync.syncJourney(this.journey.exportJourney()).subscribe({
          next: merged => {
            this.journey.importJourney(merged);
            this.loading.set(false);
            this.message.set('تم تسجيل الدخول ومزامنة بياناتك.');
            void this.router.navigateByUrl('/');
          },
          error: () => {
            this.loading.set(false);
            this.message.set('تم تسجيل الدخول. بياناتك المحلية ما زالت محفوظة.');
            void this.router.navigateByUrl('/');
          }
        });
      },
      error: response => {
        this.loading.set(false);
        const code = response?.error?.message;
        this.error.set(code === 'INVALID_CREDENTIALS' ? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.'
          : code === 'EMAIL_ALREADY_EXISTS' ? 'هذا البريد مسجّل بالفعل. جرّب تسجيل الدخول.'
          : code === 'ACCOUNT_DISABLED' ? 'هذا الحساب غير متاح حاليًا.'
          : response?.status === 0 ? 'تعذّر الاتصال بالخادم. تأكد من تشغيل Backend.'
          : 'تعذّر إتمام العملية. راجع البيانات وحاول مرة أخرى.');
      }
    });
  }
}
