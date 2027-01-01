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


import { ChangeDetectionStrategy, Component, inject, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { QuranApiService, type Ayah, type Surah, type Tafsir } from './quran-api.service';

@Component({
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="quran-page" dir="rtl">
      <header class="quran-heading">
        <div><span class="eyebrow">كلام الله تعالى</span><h1>القرآن الكريم</h1><p>اقرأ القرآن الكريم برواية النص العثماني، وابحث في الآيات واطّلع على التفسير المتاح.</p></div>
        <div class="quran-seal" aria-hidden="true">۞</div>
      </header>

      <div class="quran-tools">
        <label class="search-box"><span>⌕</span><input type="search" [ngModel]="query()" (ngModelChange)="onQueryChange($event)" placeholder="ابحث في آيات القرآن..." aria-label="ابحث في آيات القرآن"></label>
        @if (query().trim()) { <button class="clear-button" type="button" (click)="clearSearch()">إلغاء البحث</button> }
      </div>

      @if (error()) { <div class="state-message error" role="alert">{{ error() }}</div> }
      @if (loading()) { <div class="state-message">جارٍ تحميل بيانات القرآن الكريم...</div> }

      @if (query().trim()) {
        <div class="results-heading"><h2>نتائج البحث</h2><span>{{ searchResults().length }} نتيجة معروضة</span></div>
        @for (ayah of searchResults(); track ayah.surahNumber + '-' + ayah.ayahNumber) {
          <article class="ayah-card search-result">
            <div class="ayah-meta"><span>{{ surahName(ayah.surahNumber) }}</span><span>آية {{ ayah.ayahNumber }}</span></div>
            <p class="ayah-text">{{ ayah.textUthmani }}</p>
            <button class="tafsir-button" type="button" (click)="openTafsir(ayah)">عرض التفسير</button>
          </article>
        }
        @if (!loading() && searchResults().length === 0 && !error()) { <div class="state-message">لا توجد نتائج مطابقة. جرّب كلمة أخرى.</div> }
      } @else {
        <div class="quran-layout">
          <aside class="surah-panel">
            <div class="panel-heading"><h2>السور</h2><span>١١٤ سورة</span></div>
            <label class="surah-filter"><input type="search" [ngModel]="surahFilter()" (ngModelChange)="surahFilter.set($event)" placeholder="ابحث عن سورة..." aria-label="ابحث عن سورة"></label>
            <div class="surah-list">
              @for (surah of filteredSurahs(); track surah.surahNumber) {
                <button type="button" class="surah-item" [class.active]="selectedSurah()?.surahNumber === surah.surahNumber" (click)="selectSurah(surah)">
                  <span class="surah-number">{{ surah.surahNumber }}</span>
                  <span class="surah-name"><strong>{{ surah.nameArabic }}</strong><small>{{ surah.nameEnglish }}</small></span>
                  <span class="surah-count">{{ surah.totalAyahs }}</span>
                </button>
              }
              @if (!loading() && filteredSurahs().length === 0) { <p class="empty-filter">لا توجد سورة بهذا الاسم.</p> }
            </div>
          </aside>

          <section class="reading-panel">
            @if (selectedSurah(); as surah) {
              <header class="surah-header">
                <span class="eyebrow">سورة رقم {{ surah.surahNumber }}</span>
                <h2>{{ surah.nameArabic }}</h2>
                <p>{{ surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية' }} · {{ surah.totalAyahs }} آية</p>
                @if (surahData()?.basmala) { <div class="basmala">{{ surahData()?.basmala }}</div> }
              </header>
              @if (loadingSurah()) { <div class="state-message">جارٍ تحميل السورة...</div> }
              @for (ayah of ayahs(); track ayah.ayahNumber) {
                <article class="ayah-card">
                  <div class="ayah-meta"><span>الجزء {{ ayah.juz ?? '—' }}</span><span>الآية {{ ayah.ayahNumber }}</span></div>
                  <p class="ayah-text">{{ ayah.textUthmani }}</p>
                  <div class="ayah-actions">
                    @if (ayah.sajda) { <span class="sajda-tag">موضع سجدة</span> }
                    <button class="tafsir-button" type="button" (click)="openTafsir(ayah)">التفسير</button>
                  </div>
                </article>
              }
              @if (!loadingSurah() && ayahs().length === 0) { <div class="state-message">لم يتم العثور على آيات لهذه السورة.</div> }
            } @else if (!loading()) {
              <div class="reading-empty"><span>۞</span><h2>ابدأ رحلتك مع القرآن</h2><p>اختَر سورة من القائمة لعرض آياتها.</p></div>
            }
          </section>
        </div>
      }
    </section>

    @if (tafsirOpen()) {
      <div class="modal-backdrop" role="presentation" (click)="closeTafsir()">
        <section class="tafsir-modal" role="dialog" aria-modal="true" aria-labelledby="tafsir-title" (click)="$event.stopPropagation()">
          <button type="button" class="modal-close" (click)="closeTafsir()" aria-label="إغلاق">×</button>
          <span class="eyebrow">تدبّر وفهم</span><h2 id="tafsir-title">تفسير الآية</h2>
          <p class="modal-ayah">{{ activeAyah()?.textUthmani }}</p>
          @if (tafsirLoading()) { <p class="state-message">جارٍ تحميل التفسير...</p> }
          @for (item of tafsirItems(); track item.sourceName) {
            <article class="tafsir-entry"><h3>{{ item.sourceName }}</h3><small>{{ item.author }}</small><p>{{ item.text }}</p></article>
          }
          @if (!tafsirLoading() && tafsirItems().length === 0) { <p class="state-message">لا يتوفر تفسير منشور لهذه الآية حاليًا.</p> }
          @if (tafsirError()) { <p class="state-message error">{{ tafsirError() }}</p> }
        </section>
      </div>
    }
  `,
  styles: [`
    :host { display:block; --quran-accent:#795b7e; --quran-gold:#b18c4e; color:var(--text); }
    .quran-page { display:grid; gap:18px; }.quran-heading { display:flex; justify-content:space-between; align-items:center; padding:28px 32px; border-radius:18px; color:#fff; background:linear-gradient(115deg,#49354f,#795b7e 70%,#927496); }.eyebrow { color:#b99cbd; font-size:11px; font-weight:700; }.quran-heading .eyebrow { color:#ead9ed; }.quran-heading h1 { font:700 36px 'Amiri',serif; margin:8px 0; }.quran-heading p { color:#eee4ef; font-size:12px; line-height:1.9; margin:0; }.quran-seal { width:78px; height:78px; display:grid; place-items:center; border:1px solid #ffffff55; border-radius:50%; color:#f0d9a8; font-size:48px; }
    .quran-tools { display:flex; gap:10px; }.search-box { display:flex; align-items:center; gap:10px; flex:1; padding:0 15px; min-height:46px; border:1px solid var(--line); border-radius:11px; background:var(--surface); color:var(--muted); }.search-box span { font-size:24px; }.search-box input,.surah-filter input { width:100%; border:0; outline:0; background:transparent; color:var(--text); font:inherit; font-size:12px; }.clear-button { border:1px solid var(--line); border-radius:10px; padding:0 15px; background:var(--surface); color:var(--accent); cursor:pointer; font-size:12px; }
    .quran-layout { display:grid; grid-template-columns:270px minmax(0,1fr); gap:16px; align-items:start; }.surah-panel,.reading-panel { border:1px solid var(--line); border-radius:15px; background:var(--surface); overflow:hidden; }.panel-heading { display:flex; justify-content:space-between; align-items:center; padding:17px 16px 10px; }.panel-heading h2,.results-heading h2 { margin:0; font:700 20px 'Amiri',serif; }.panel-heading span,.results-heading span { color:var(--muted); font-size:10px; }.surah-filter { display:block; margin:0 12px 10px; padding:10px; border-radius:8px; background:var(--surface-soft); }.surah-list { max-height:680px; overflow:auto; padding:0 8px 8px; }.surah-item { width:100%; display:flex; align-items:center; gap:10px; padding:10px 8px; border:0; border-radius:9px; background:transparent; color:var(--text); text-align:right; cursor:pointer; }.surah-item:hover,.surah-item.active { background:var(--surface-soft); }.surah-number { display:grid; place-items:center; width:30px; height:30px; flex:0 0 30px; border:1px solid var(--line); border-radius:9px; color:var(--accent); font-size:11px; }.surah-name { display:grid; gap:2px; flex:1; }.surah-name strong { font-size:12px; }.surah-name small,.surah-count { color:var(--muted); font-size:9px; }.surah-count { padding:4px 6px; border-radius:6px; background:var(--surface-soft); }
    .reading-panel { padding:18px; }.surah-header { text-align:center; padding:15px 10px 24px; border-bottom:1px solid var(--line); }.surah-header h2 { margin:7px 0 2px; font:700 30px 'Amiri',serif; color:var(--accent-strong); }.surah-header p { margin:0; color:var(--muted); font-size:10px; }.basmala { margin-top:22px; font:24px 'Amiri',serif; color:var(--text); }.ayah-card { padding:17px 5px; border-bottom:1px solid var(--line); }.ayah-card:last-child { border-bottom:0; }.ayah-meta { display:flex; justify-content:space-between; color:var(--muted); font-size:9px; }.ayah-text { margin:15px 0; font:26px/2.15 'Amiri',serif; text-align:justify; color:var(--text); }.ayah-actions { display:flex; justify-content:flex-end; align-items:center; gap:12px; }.tafsir-button { border:1px solid #d8c8da; border-radius:7px; padding:6px 11px; background:var(--surface-soft); color:var(--accent-strong); font-size:10px; cursor:pointer; }.sajda-tag { color:#98753c; font-size:10px; }.reading-empty { display:grid; justify-items:center; padding:100px 20px; text-align:center; }.reading-empty span { font-size:48px; color:var(--quran-gold); }.reading-empty h2 { font:700 25px 'Amiri',serif; }.reading-empty p { color:var(--muted); font-size:12px; }.state-message { padding:20px; text-align:center; color:var(--muted); font-size:12px; }.error { color:#b44e58; }.results-heading { display:flex; justify-content:space-between; align-items:center; }.search-result { padding:18px; margin-bottom:10px; border:1px solid var(--line); border-radius:12px; background:var(--surface); }.search-result .ayah-text { margin:12px 0; }.empty-filter { padding:12px; color:var(--muted); font-size:11px; text-align:center; }
    .modal-backdrop { position:fixed; inset:0; z-index:20; display:grid; place-items:center; padding:18px; background:#17121dcc; }.tafsir-modal { position:relative; width:min(620px,100%); max-height:85vh; overflow:auto; padding:28px; border-radius:17px; background:var(--surface); color:var(--text); }.modal-close { position:absolute; left:18px; top:14px; border:0; background:transparent; color:var(--muted); font-size:27px; cursor:pointer; }.tafsir-modal h2 { margin:7px 0 15px; font:700 26px 'Amiri',serif; }.modal-ayah { padding:14px; border-radius:10px; background:var(--surface-soft); font:21px/2 'Amiri',serif; }.tafsir-entry { padding:15px 0; border-bottom:1px solid var(--line); }.tafsir-entry h3 { margin:0 0 3px; font-size:13px; }.tafsir-entry small { color:var(--muted); }.tafsir-entry p { font:17px/2 'Amiri',serif; white-space:pre-line; }
    @media(max-width:850px) { .quran-layout { grid-template-columns:220px minmax(0,1fr); gap:10px; }.reading-panel { padding:12px; }.ayah-text { font-size:23px; } }
    @media(max-width:650px) { .quran-heading { padding:22px; }.quran-heading h1 { font-size:29px; }.quran-seal { width:55px; height:55px; font-size:34px; }.quran-layout { grid-template-columns:1fr; }.surah-list { display:flex; gap:5px; max-height:none; overflow-x:auto; padding:0 8px 10px; }.surah-item { width:auto; min-width:125px; }.surah-filter { margin-bottom:8px; }.ayah-text { font-size:22px; }.tafsir-modal { padding:23px 18px; } }
  `]
})
export class QuranPage {
  private readonly api = inject(QuranApiService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly surahs = signal<Surah[]>([]);
  protected readonly selectedSurah = signal<Surah | null>(null);
  protected readonly surahData = signal<(Surah & { basmala: string | null; ayahs: Ayah[] }) | null>(null);
  protected readonly ayahs = signal<Ayah[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadingSurah = signal(false);
  protected readonly error = signal('');
  protected readonly query = signal('');
  protected readonly surahFilter = signal('');
  protected readonly searchResults = signal<Ayah[]>([]);
  protected readonly tafsirOpen = signal(false);
  protected readonly tafsirLoading = signal(false);
  protected readonly tafsirItems = signal<Tafsir[]>([]);
  protected readonly tafsirError = signal('');
  protected readonly activeAyah = signal<Ayah | null>(null);
  private searchTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    if (!this.isBrowser) { this.loading.set(false); return; }
    this.api.getSurahs().subscribe({
      next: (response) => {
        this.surahs.set(response.data ?? []);
        this.loading.set(false);
        const first = response.data?.[0];
        if (first) this.selectSurah(first);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('تعذّر تحميل السور. تأكدي من تشغيل Backend على http://localhost:5000.');
      },
    });
  }

  protected filteredSurahs(): Surah[] {
    const term = this.surahFilter().trim().toLocaleLowerCase();
    if (!term) return this.surahs();
    return this.surahs().filter((surah) =>
      surah.nameArabic.includes(term) || surah.nameEnglish.toLocaleLowerCase().includes(term) || String(surah.surahNumber) === term
    );
  }

  protected surahName(number: number): string {
    return this.surahs().find((surah) => surah.surahNumber === number)?.nameArabic ?? `سورة ${number}`;
  }

  protected selectSurah(surah: Surah): void {
    this.selectedSurah.set(surah);
    this.surahData.set(null);
    this.ayahs.set([]);
    this.loadingSurah.set(true);
    this.error.set('');
    this.api.getSurah(surah.surahNumber).subscribe({
      next: (response) => {
        this.surahData.set(response.data);
        this.ayahs.set(response.data.ayahs ?? []);
        this.loadingSurah.set(false);
      },
      error: () => {
        this.loadingSurah.set(false);
        this.error.set('تعذّر تحميل السورة. راجعي اتصال الخادم.');
      },
    });
  }

  protected onQueryChange(value: string): void {
    this.query.set(value);
    if (this.searchTimer) clearTimeout(this.searchTimer);
    if (!value.trim()) { this.searchResults.set([]); return; }
    this.searchTimer = setTimeout(() => {
      this.api.search(value.trim()).subscribe({
        next: (response) => this.searchResults.set(response.data ?? []),
        error: () => this.error.set('حدث خطأ أثناء البحث في القرآن.'),
      });
    }, 350);
  }

  protected clearSearch(): void {
    this.query.set('');
    this.searchResults.set([]);
    this.error.set('');
  }

  protected openTafsir(ayah: Ayah): void {
    this.activeAyah.set(ayah);
    this.tafsirOpen.set(true);
    this.tafsirLoading.set(true);
    this.tafsirItems.set([]);
    this.tafsirError.set('');
    this.api.getAyahTafsir(ayah.surahNumber, ayah.ayahNumber).subscribe({
      next: (response) => { this.tafsirItems.set(response.data ?? []); this.tafsirLoading.set(false); },
      error: () => { this.tafsirLoading.set(false); this.tafsirError.set('تعذّر تحميل التفسير حاليًا.'); },
    });
  }

  protected closeTafsir(): void { this.tafsirOpen.set(false); }
}
