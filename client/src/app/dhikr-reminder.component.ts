import { Component, OnDestroy, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-dhikr-reminder',
  standalone: true,
  template: `
    <aside class="reminder" dir="rtl" aria-label="تذكير الذكر">
      <div class="reminder-head">
        <span class="bead">۞</span>
        <div><strong>رفيق الذكر</strong><small>تذكير لطيف كل 15 دقيقة</small></div>
        <button class="close" type="button" (click)="expanded.update(v => !v)" [attr.aria-expanded]="expanded()">{{ expanded() ? '−' : '+' }}</button>
      </div>
      @if (expanded()) {
        <p class="reminder-copy">«ألا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ»</p>
        <div class="reminder-actions">
          @if (!enabled()) {
            <button type="button" class="enable" (click)="enable()">فعّل التذكير</button>
          } @else {
            <span class="active">التذكير مفعّل</span>
            <button type="button" class="disable" (click)="disable()">إيقاف</button>
          }
        </div>
        @if (message()) { <small class="message" role="status">{{ message() }}</small> }
        <small class="notice">يعمل أثناء بقاء الموقع مفتوحًا. قد تمنع إعدادات المتصفح الإشعارات.</small>
      }
    </aside>
  `,
  styles: [`
    :host{position:fixed;z-index:30;left:22px;bottom:20px;font-family:'Cairo',sans-serif}
    .reminder{width:min(300px,calc(100vw - 32px));padding:13px 15px;border:1px solid #e6d8df;border-radius:17px;background:#fffdfb;color:#49313f;box-shadow:0 12px 38px #39233320}
    .reminder-head{display:flex;align-items:center;gap:10px}.bead{display:grid;place-items:center;width:38px;height:38px;border-radius:13px;background:#f3e8ee;color:#80536d;font-size:23px}
    .reminder-head div{display:grid;gap:1px;flex:1}.reminder-head strong{font-size:13px}.reminder-head small,.notice,.message{font-size:10px;color:#887785}
    .close{width:29px;height:29px;border:0;border-radius:9px;background:#f6eff2;color:#80536d;font-size:19px;cursor:pointer}
    .reminder-copy{margin:12px 0;padding:10px;border-radius:10px;background:#fbf5f7;text-align:center;font:18px/1.8 'Amiri',serif;color:#67445a}
    .reminder-actions{display:flex;align-items:center;gap:8px}.enable,.disable{border:0;border-radius:9px;padding:8px 12px;font-size:11px;font-weight:700;cursor:pointer}
    .enable{background:#75485f;color:white}.disable{background:#f3e8ee;color:#75485f}.active{font-size:11px;color:#47785c;font-weight:700}
    .notice{display:block;margin-top:9px;line-height:1.7}.message{display:block;margin-top:7px;color:#75485f}
    @media(max-width:600px){:host{left:10px;bottom:10px}.reminder{width:min(280px,calc(100vw - 20px))}}
  `]
})
export class DhikrReminderComponent implements OnDestroy {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private timer?: ReturnType<typeof setInterval>;
  protected readonly expanded = signal(false);
  protected readonly enabled = signal(false);
  protected readonly message = signal('');

  constructor() {
    if (!this.browser) return;
    this.enabled.set(localStorage.getItem('mishkat-dhikr-reminder') === 'on');
    if (this.enabled()) this.start();
  }

  protected async enable(): Promise<void> {
    if (!this.browser || !('Notification' in window)) {
      this.message.set('المتصفح لا يدعم إشعارات سطح المكتب.');
      return;
    }
    if (Notification.permission === 'denied') {
      this.message.set('الإشعارات محظورة من إعدادات المتصفح. اسمحي بها للموقع أولًا.');
      return;
    }
    const permission = Notification.permission === 'granted'
      ? 'granted'
      : await Notification.requestPermission();
    if (permission !== 'granted') {
      this.message.set('لم يتم السماح بالإشعارات.');
      return;
    }
    this.enabled.set(true);
    localStorage.setItem('mishkat-dhikr-reminder', 'on');
    this.message.set('هيوصلك تذكير كل ربع ساعة ما دام الموقع مفتوحًا.');
    this.start();
    this.notify();
  }

  protected disable(): void {
    this.enabled.set(false);
    localStorage.removeItem('mishkat-dhikr-reminder');
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
    this.message.set('تم إيقاف التذكير.');
  }

  private start(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => this.notify(), 15 * 60 * 1000);
  }

  private notify(): void {
    if (!this.browser || Notification.permission !== 'granted') return;
    try {
      new Notification('مِشكاة | لحظة ذكر', {
        body: 'خذ دقيقة لذكر الله: سبحان الله، والحمد لله، ولا إله إلا الله، والله أكبر.',
        tag: 'mishkat-quarter-hour-dhikr',
        silent: false,
      });
    } catch {
      this.message.set('تعذّر عرض الإشعار في هذه اللحظة.');
    }
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }
}
