import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  standalone: true,
  template: `
    <section class="welcome">
      <div class="welcome-copy">
        <span class="eyebrow">مِشكاة · نورٌ يهدي الطريق</span>
        <h1>رفيقك إلى <em>السكينة</em> والمعرفة</h1>
        <p>مساحة تجمع القرآن الكريم، والذكر، والسنة، والسيرة النبوية في تجربة عربية هادئة.</p>
        <a class="primary-link" href="/quran">ابدأ رحلتك مع القرآن <span>←</span></a>
      </div>
      <div class="welcome-art" aria-hidden="true"><div class="arch"><span>۞</span><small>وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا</small></div></div>
    </section>
    <div class="section-heading"><div><span class="eyebrow">اكتشف مشكاة</span><h2>أبواب الخير والمعرفة</h2></div><p>اختر القسم الذي تريد البدء منه</p></div>
    <section class="feature-grid">
      @for (item of features; track item.title) {
        <a class="feature-card" [href]="item.href">
          <span class="feature-icon">{{ item.icon }}</span>
          <span class="feature-title">{{ item.title }}</span>
          <span class="feature-description">{{ item.description }}</span>
          <span class="feature-arrow">←</span>
        </a>
      }
    </section>
    <section class="daily-note">
      <span class="note-symbol">❞</span>
      <div><span class="eyebrow">مساحة للتدبر</span><p>اجعل لنفسك وردًا من القرآن، ونصيبًا من الذكر، وخطوةً كل يوم في طلب العلم النافع.</p></div>
    </section>
  `,
  styles: [`
    :host { display:block; color:var(--text); }
    .welcome { min-height:310px; display:grid; grid-template-columns:1.25fr .75fr; overflow:hidden; border-radius:22px; background:linear-gradient(120deg,#4e3855,#795b7e 62%,#9a7b9e); color:#fff; }
    .welcome-copy { padding:48px 44px; align-self:center; }.eyebrow { color:#b99cbd; font-size:11px; font-weight:700; letter-spacing:.04em; }.welcome .eyebrow { color:#ead9ed; }
    h1 { margin:14px 0 12px; font-family:'Amiri',serif; font-size:clamp(32px,4vw,48px); font-weight:700; line-height:1.35; }h1 em { color:#f0d9a8; font-style:normal; }
    .welcome-copy p { max-width:480px; color:#eee4ef; font-size:13px; line-height:2.1; margin:0 0 24px; }.primary-link { display:inline-flex; align-items:center; gap:16px; padding:11px 17px; border-radius:9px; background:#f0d9a8; color:#49344f; text-decoration:none; font-size:12px; font-weight:700; }.primary-link span { font-size:17px; }
    .welcome-art { display:grid; place-items:center; position:relative; background:radial-gradient(ellipse at center,rgba(255,255,255,.13),transparent 65%); }.arch { width:190px; height:230px; border:1px solid rgba(255,255,255,.35); border-radius:100px 100px 12px 12px; display:flex; flex-direction:column; justify-content:center; align-items:center; gap:22px; box-shadow:0 0 0 12px rgba(255,255,255,.04),0 0 0 26px rgba(255,255,255,.025); }.arch span { font-size:72px; color:#f0d9a8; }.arch small { font-family:'Amiri',serif; color:#f6eaf7; font-size:15px; }
    .section-heading { display:flex; align-items:end; justify-content:space-between; margin:34px 2px 16px; }.section-heading h2 { margin:5px 0 0; font-family:'Amiri',serif; font-size:27px; }.section-heading p { color:var(--muted); font-size:11px; }
    .feature-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:13px; }.feature-card { position:relative; display:flex; flex-direction:column; min-height:158px; padding:20px; border:1px solid var(--line); border-radius:15px; background:var(--surface); color:var(--text); text-decoration:none; transition:transform .2s,border-color .2s,box-shadow .2s; }.feature-card:hover { transform:translateY(-3px); border-color:#cbb7ce; box-shadow:0 10px 24px rgba(62,40,67,.06); }.feature-icon { width:38px; height:38px; display:grid; place-items:center; border-radius:12px; background:var(--surface-soft); color:var(--accent); font-size:20px; margin-bottom:13px; }.feature-title { font-weight:700; font-size:13px; }.feature-description { color:var(--muted); font-size:10px; line-height:1.9; margin-top:5px; }.feature-arrow { position:absolute; left:18px; top:22px; color:var(--accent); }
    .daily-note { display:flex; align-items:center; gap:18px; margin-top:20px; padding:18px 22px; border:1px solid #eadfc9; border-radius:15px; background:#fbf7ee; color:#544653; }.note-symbol { font-family:'Amiri',serif; font-size:38px; color:#b18c4e; }.daily-note p { margin:5px 0 0; font-family:'Amiri',serif; font-size:18px; line-height:1.8; }
    @media(max-width:760px) { .welcome { grid-template-columns:1fr; }.welcome-copy { padding:32px 25px; }.welcome-art { display:none; }.feature-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }.section-heading { align-items:start; flex-direction:column; gap:4px; } }
    @media(max-width:420px) { .feature-grid { grid-template-columns:1fr; }.feature-card { min-height:130px; } }
  `]
})
export class HomePage {
  protected readonly features = [
    { icon: '۞', title: 'القرآن الكريم', description: 'السور والآيات والتفسير والتدبر', href: '/quran' },
    { icon: '✧', title: 'أسماء الله الحسنى', description: 'الأسماء ومعانيها وشروحها', href: '/asma' },
    { icon: '◉', title: 'الأذكار والأدعية', description: 'أذكار اليوم والدعوات المأثورة', href: '/azkar' },
    { icon: '❞', title: 'الحديث النبوي', description: 'الأحاديث ومصادرها ودرجاتها', href: '/hadith' },
    { icon: '☼', title: 'السيرة النبوية', description: 'أحداث السيرة بترتيبها الزمني', href: '/seerah' },
    { icon: '◌', title: 'المسبحة الذكية', description: 'تسبيح بالصوت والإيماءات', href: '/tasbeeh' },
  ];
}

@Component({
  standalone: true,
  template: `
    <section class="section-page">
      <span class="eyebrow">مِشكاة · {{ title }}</span>
      <h1>{{ title }}</h1>
      <p>{{ description }}</p>
      <div class="coming-soon"><span>✧</span><strong>القسم قيد التجهيز</strong><small>سيتم ربط هذه الصفحة ببيانات الـ API الخاصة بها ضمن مراحل تنفيذ الواجهة.</small></div>
      <a href="/" class="back-link">العودة للرئيسية ←</a>
    </section>
  `,
  styles: [`
    :host { display:block; }.section-page { min-height:460px; padding:42px; border:1px solid var(--line); border-radius:20px; background:var(--surface); }.eyebrow { color:var(--accent); font-size:11px; }.section-page h1 { margin:12px 0; font-family:'Amiri',serif; font-size:38px; color:var(--text); }.section-page>p { color:var(--muted); font-size:13px; }.coming-soon { display:grid; justify-items:center; gap:10px; max-width:430px; margin:65px auto 35px; padding:30px; border:1px dashed var(--line); border-radius:16px; text-align:center; }.coming-soon span { color:var(--accent); font-size:28px; }.coming-soon strong { color:var(--text); }.coming-soon small { color:var(--muted); line-height:1.9; }.back-link { color:var(--accent); text-decoration:none; font-size:12px; }
  `]
})
export class SectionPage {
  private readonly route = inject(ActivatedRoute);
  protected readonly title = String(this.route.snapshot.data['title'] ?? 'القسم');
  protected readonly description = String(this.route.snapshot.data['description'] ?? '');
}
