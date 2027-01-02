import { Component, inject, signal, PLATFORM_ID } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { JourneyStorageService, type SavedAyah } from './journey-storage.service';

@Component({
  standalone: true,
  template: `
    <section class="welcome">
      <div class="welcome-copy">
        <span class="eyebrow">مِشكاة · مساحة اليوم</span>
        <h1>أهلًا بك في مِشكاة،<br><em>مساحة تجدّد فيها صلتك بالنور</em></h1>
        <p>رحلة هادئة تجمع القرآن والذكر والمعرفة الموثوقة؛ لا سباق فيها ولا ضجيج، فقط خطوة صغيرة تقرّبك كل يوم.</p>
        <div class="welcome-actions"><a class="primary-link" href="/quran">ابدأ رحلتك <span>←</span></a><a class="secondary-link" href="/azkar">لحظة ذكر</a></div>
      </div>
      <div class="welcome-art" aria-label="آية اليوم"><div class="sun-disc"></div><div class="arch"><span>﴿</span><strong>فَاذْكُرُونِي<br>أَذْكُرْكُمْ</strong><small>البقرة · ١٥٢</small></div></div>
    </section>
    <section class="daily-light">
      <div class="daily-title"><span class="eyebrow">TODAY'S LIGHT · مساحة اليوم</span><h2>ابدأ يومك بمعنى يبقى معك</h2><p>وقفة يومية قصيرة تجمع الآية والقيمة والذكر والعمل.</p></div>
      <div class="light-grid">
        <article class="light-card ayah-light"><span class="light-label">آية اليوم · {{ today.ayahRef }}</span><p class="light-verse">{{ today.ayah }}</p><p>{{ today.reflection }}</p><a href="/quran">اقرأ الآية وتفسيرها ←</a></article>
        <article class="light-card"><span class="light-label">قيمة اليوم</span><h3>{{ today.value }}</h3><p>{{ today.meaning }}</p><span class="light-foot">خطوة عملية: {{ today.step }}</span></article>
        <article class="light-card"><span class="light-label">ذكر اليوم</span><h3 class="dhikr-today">{{ today.dhikr }}</h3><p>{{ today.dhikrNote }}</p><small class="source">المصدر: {{ today.dhikrSource }}</small><a href="/azkar">افتح الأذكار ومصادرها ←</a></article>
        <article class="light-card story-light"><span class="light-label">حكاية اليوم</span><h3>{{ today.storyTitle }}</h3><p>{{ today.story }}</p><small class="source">المرجع: {{ today.storySource }}</small></article>
      </div>
    </section>
    <section class="continue-strip"><div><span class="eyebrow">أكمل رحلتك</span><h2>كل عودة تبدأ من خطوة</h2><p>تابع القراءة أو افتح جلسة ذكر قصيرة. سنضيف مزامنة موضعك وملاحظاتك إلى مساحتك الشخصية.</p></div><div class="continue-actions"><a href="/quran">القرآن والتدبر</a><a href="/tasbeeh">ابدأ التسبيح</a></div></section>
    <div class="section-heading"><div><span class="eyebrow">اكتشف بالمعنى</span><h2>ماذا يحتاج قلبك اليوم؟</h2></div><p>مداخل مختلفة لموضوع واحد</p></div>
    <section class="explore-search">
      <label><span>اكتشف بالمعنى</span><input type="search" [value]="searchQuery()" (input)="searchQuery.set($any($event.target).value)" (keydown.enter)="searchByMeaning()" placeholder="اكتب: الصبر، الرحمة، التوبة، الرزق..." /></label>
      <button type="button" (click)="searchByMeaning()" [disabled]="searchLoading()">{{ searchLoading() ? 'جارٍ البحث...' : 'ابحث في مِشكاة' }}</button>
    </section>
    @if (searchError()) { <p class="search-error">{{ searchError() }}</p> }
    @if (searchGroups().length) {
      <section class="meaning-results">
        @for (group of searchGroups(); track group.key) {
          <article class="meaning-group"><h3>{{ group.label }}</h3>
            @for (item of group.items; track item._id || item.slug || item.ayahNumber) {
              <p>{{ item.nameArabic || item.titleArabic || item.title || item.textArabic || item.textSimple || item.text || item.summary || item.meaning || item.contentArabic }}</p>
            }
            <a [href]="group.href">استكشف هذا الباب ←</a>
          </article>
        }
      </section>
    }
    <section class="topic-grid"><a href="/quran"><strong>الصبر</strong><span>آيات ومعانٍ وتفسير</span></a><a href="/azkar"><strong>الطمأنينة</strong><span>أذكار وأدعية مأثورة</span></a><a href="/seerah"><strong>الثبات</strong><span>مواقف من السيرة النبوية</span></a><a href="/library"><strong>القدوة</strong><span>قصص الأنبياء والصالحين</span></a></section>
    <div class="section-heading"><div><span class="eyebrow">أبواب مِشكاة</span><h2>رحلات تتجاوز التصفح المعتاد</h2></div><p>تعلّم، تدبّر، وارجع لما أثر فيك</p></div>
    <section class="feature-grid">
      @for (item of features; track item.title) {
        <a class="feature-card" [href]="item.href"><span class="feature-icon">{{ item.icon }}</span><span class="feature-title">{{ item.title }}</span><span class="feature-description">{{ item.description }}</span><span class="feature-arrow">←</span></a>
      }
    </section>
    <section class="daily-note"><span class="note-symbol">❞</span><div><span class="eyebrow">مبدأ مِشكاة</span><p>لا محتوى ديني بلا مصدر واضح، ولا إشعار يضغط عليك، ولا عبادة تتحول إلى منافسة.</p></div></section>
  `,
  styles: [`    .daily-light{margin-top:24px}.daily-title{margin:0 2px 13px}.daily-title h2{font:700 26px 'Amiri',serif;margin:5px 0}.daily-title p{font-size:11px;color:var(--muted);margin:0}.light-grid{display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:12px}.light-card{padding:19px;border:1px solid var(--line);border-radius:16px;background:var(--surface);min-width:0}.light-label{font-size:10px;font-weight:800;color:var(--accent)}.light-card h3{font:700 23px 'Amiri',serif;margin:12px 0 6px}.light-card p{font-size:11px;line-height:2;color:var(--muted)}.light-card .light-verse{font:22px/2 'Amiri',serif;color:var(--text);margin:12px 0}.light-card a{font-size:10px;color:var(--accent);text-decoration:none;font-weight:700}.light-foot{display:block;margin-top:12px;padding-top:10px;border-top:1px solid var(--line);font-size:10px;color:var(--accent-strong)}.dhikr-today{font-size:20px!important}.continue-strip{display:flex;justify-content:space-between;align-items:center;gap:15px;margin-top:15px;padding:20px;border-radius:16px;background:#f3e9ee;border:1px solid #e5d4dd;color:#57394b}.continue-strip h2{font:700 21px 'Amiri',serif;margin:5px 0}.continue-strip p{font-size:11px;line-height:1.9;margin:0;color:#806779}.continue-strip .eyebrow{color:#80536d}.continue-actions{display:flex;gap:8px;flex-wrap:wrap}.continue-actions a{padding:10px 13px;border-radius:9px;background:#75485f;color:white;text-decoration:none;font-size:10px;font-weight:700}.topic-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.topic-grid a{display:grid;gap:5px;padding:17px;border-radius:13px;border:1px solid var(--line);background:var(--surface);text-decoration:none;color:var(--text)}.topic-grid strong{font:700 19px 'Amiri',serif}.topic-grid span{font-size:10px;color:var(--muted)}@media(max-width:760px){.light-grid{grid-template-columns:1fr}.continue-strip{align-items:flex-start;flex-direction:column}.topic-grid{grid-template-columns:repeat(2,1fr)}}

    :host { display:block; color:var(--text); }
    .welcome { min-height:340px; display:grid; grid-template-columns:1.15fr .85fr; overflow:hidden; border-radius:25px; background:linear-gradient(118deg,#56364B 0%,#81566F 58%,#B17B8F 100%); color:#FFF8EC; position:relative; isolation:isolate; }
    .welcome:after { content:''; position:absolute; width:330px; height:330px; border:1px solid #ffffff22; border-radius:50%; left:-100px; bottom:-190px; box-shadow:0 0 0 28px #ffffff09,0 0 0 58px #ffffff07; z-index:-1; }
    .welcome-copy { padding:45px 43px; align-self:center; }.eyebrow { color:#80536D; font-size:11px; font-weight:800; letter-spacing:.03em; }.welcome .eyebrow { color:#F2DCE6; }
    h1 { margin:13px 0 12px; font-family:'Amiri',serif; font-size:clamp(34px,4.2vw,51px); font-weight:700; line-height:1.35; }h1 em { color:#F2C45C; font-style:normal; }
    .welcome-copy p { max-width:490px; color:#F6EAF0; font-size:13px; line-height:2.15; margin:0 0 23px; }.welcome-actions { display:flex; align-items:center; gap:11px; flex-wrap:wrap; }.primary-link,.secondary-link { display:inline-flex; align-items:center; gap:15px; padding:11px 17px; border-radius:10px; text-decoration:none; font-size:12px; font-weight:800; }.primary-link { background:#F2C45C; color:#56364B; }.primary-link span { font-size:17px; }.secondary-link { border:1px solid #ffffff70; color:#FFF8EC; background:#ffffff12; }
    .welcome-art { display:grid; place-items:center; position:relative; overflow:hidden; }.sun-disc { position:absolute; width:240px; height:240px; border-radius:50%; background:radial-gradient(circle,#F2C45C 0 45%,#F2C45C55 46% 60%,transparent 61%); opacity:.9; transform:translate(12px,-6px); }.arch { position:relative; z-index:1; width:220px; height:260px; border:1px solid #FFF8EC99; border-radius:115px 115px 18px 18px; display:flex; flex-direction:column; justify-content:center; align-items:center; gap:13px; background:#56364B44; box-shadow:0 0 0 12px #ffffff0b,0 0 0 25px #ffffff08; }.arch span { font:50px 'Amiri',serif; color:#F2C45C; }.arch strong { font:700 22px/1.9 'Amiri',serif; color:#FFF8EC; text-align:center; }.arch small { color:#D8EEE5; font-size:11px; }
    .today-strip { display:flex; align-items:center; justify-content:space-between; gap:18px; margin-top:17px; padding:20px 23px; border:1px solid #E8D9AE; border-radius:17px; background:#FFF1CC; color:#55451E; }.today-strip .eyebrow { color:#967323; }.today-strip h2 { margin:4px 0; font:700 21px 'Amiri',serif; }.today-strip p { margin:0; color:#806C3E; font-size:11px; }.today-strip>a { flex:0 0 auto; padding:10px 14px; border-radius:9px; background:#56364B; color:#FFF8EC; text-decoration:none; font-size:11px; font-weight:700; }
    .section-heading { display:flex; align-items:end; justify-content:space-between; margin:31px 2px 15px; }.section-heading h2 { margin:5px 0 0; font-family:'Amiri',serif; font-size:27px; }.section-heading p { color:var(--muted); font-size:11px; }
    .feature-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:13px; }.feature-card { position:relative; display:flex; flex-direction:column; min-height:158px; padding:20px; border:1px solid var(--line); border-radius:17px; background:var(--surface); color:var(--text); text-decoration:none; transition:transform .2s,border-color .2s,box-shadow .2s; }.feature-card:hover { transform:translateY(-3px); border-color:#D9B9C8; box-shadow:0 12px 27px #56364b12; }.feature-icon { width:40px; height:40px; display:grid; place-items:center; border-radius:13px; background:var(--surface-soft); color:var(--accent); font-size:20px; margin-bottom:13px; }.feature-card:nth-child(2) .feature-icon,.feature-card:nth-child(6) .feature-icon { background:#FCE8E1; color:#A96F87; }.feature-card:nth-child(3) .feature-icon { background:#FFF1CC; color:#987323; }.feature-title { font-weight:800; font-size:13px; }.feature-description { color:var(--muted); font-size:10px; line-height:1.9; margin-top:5px; }.feature-arrow { position:absolute; left:18px; top:22px; color:var(--accent); }
    .daily-note { display:flex; align-items:center; gap:18px; margin-top:18px; padding:17px 21px; border:1px solid var(--line); border-radius:15px; background:var(--surface); color:var(--text); }.note-symbol { font-family:'Amiri',serif; font-size:38px; color:var(--coral); }.daily-note p { margin:5px 0 0; font-family:'Amiri',serif; font-size:18px; line-height:1.8; }
    @media(max-width:760px) { .welcome { grid-template-columns:1fr; }.welcome-copy { padding:32px 25px; }.welcome-art { display:none; }.today-strip { align-items:flex-start; flex-direction:column; }.feature-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }.section-heading { align-items:start; flex-direction:column; gap:4px; } }
    @media(max-width:420px) { .feature-grid { grid-template-columns:1fr; }.feature-card { min-height:130px; }.today-strip h2 { font-size:19px; } }
  `]
})
export class HomePage {
  private readonly http = inject(HttpClient);
  protected readonly searchQuery = signal('');
  protected readonly searchResults = signal<Record<string, any[]> | null>(null);
  protected readonly searchLoading = signal(false);
  protected readonly searchError = signal('');
  protected searchGroups(): { key: string; label: string; href: string; items: any[] }[] {
    const labels: Record<string, { label: string; href: string }> = {
      Ayah: { label: 'القرآن الكريم', href: '/quran' }, Tafsir: { label: 'التفسير', href: '/quran' },
      Hadith: { label: 'الحديث', href: '/hadith' }, Azkar: { label: 'الأذكار', href: '/azkar' },
      Dua: { label: 'الأدعية', href: '/duas' }, SeerahEvent: { label: 'السيرة', href: '/seerah' },
      Companion: { label: 'الصحابة', href: '/companions' }, Library: { label: 'المكتبة', href: '/library' },
      AsmaName: { label: 'أسماء الله الحسنى', href: '/asma' }
    };
    return Object.entries(this.searchResults() ?? {}).filter(([, items]) => items?.length)
      .map(([key, items]) => ({ key, ...(labels[key] ?? { label: key, href: '/' }), items }));
  }
  protected searchByMeaning(): void {
    const q = this.searchQuery().trim();
    if (q.length < 2) { this.searchError.set('اكتب كلمتين على الأقل للبحث.'); return; }
    this.searchLoading.set(true); this.searchError.set('');
    this.http.get<any>('http://localhost:5000/api/v1/search', { params: { q } }).subscribe({
      next: response => { this.searchResults.set(response.data ?? {}); this.searchLoading.set(false); },
      error: () => { this.searchLoading.set(false); this.searchError.set('تعذّر البحث الآن. تأكدي من تشغيل الخادم.'); }
    });
  }
  private readonly dailyContent = [
    { ayahRef: "البقرة · ١٥٢", ayah: "فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ", reflection: "الذكر والشكر صلة متجددة بالله، وليسا مجرد كلمات تُقال على عجل.", value: "الشكر", meaning: "لاحظ نعمة اعتدت وجودها، وتأمل كيف تستخدمها في الخير.", step: "اكتب نعمة واحدة، ثم استخدمها اليوم في عمل نافع.", dhikr: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", dhikrNote: "اجمع بين تنزيه الله وحمده، وقل الذكر بتأنٍ وحضور قلب.", dhikrSource: "صحيح البخاري، كتاب الدعوات؛ وصحيح مسلم، كتاب الذكر.", storyTitle: "عبادة الشاكر", story: "كان النبي ﷺ يقوم من الليل حتى تتفطر قدماه، فلما سُئل عن ذلك قال: «أفلا أكون عبدًا شكورًا؟»", storySource: "صحيح البخاري، حديث ٤٨٣٧." },
    { ayahRef: "الرعد · ٢٨", ayah: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ", reflection: "طمأنينة القلب ليست وعدًا بزوال كل ابتلاء، بل سكينة يستمدها القلب من صلته بالله.", value: "الطمأنينة", meaning: "امنح نفسك لحظة هدوء، وردّ قلبك إلى ذكر الله بدل الاسترسال مع القلق.", step: "ابتعد عن المشتتات لدقيقة وردد ذكرًا تعرفه.", dhikr: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", dhikrNote: "استعن بالله واعترف أن القوة والتوفيق منه سبحانه.", dhikrSource: "صحيح البخاري، حديث ٦٣٨٤؛ وصحيح مسلم، كتاب الذكر.", storyTitle: "الكلمة التي تطمئن", story: "علّم النبي ﷺ أصحابه أن «لا حول ولا قوة إلا بالله» كنز من كنوز الجنة؛ فهي تذكير بالافتقار إلى الله.", storySource: "صحيح البخاري، حديث ٦٣٨٤." },
    { ayahRef: "الشرح · ٥–٦", ayah: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا", reflection: "تكرار الوعد باليسر يفتح باب الرجاء، ويعلّمنا ألا نحصر المستقبل في مشقة الحاضر.", value: "الرجاء", meaning: "لا تجعل صعوبة اللحظة حكمًا نهائيًا على ما سيأتي.", step: "اكتب أمرًا يشغلك، ثم حدّد خطوة صغيرة ممكنة اليوم.", dhikr: "حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ", dhikrNote: "ذكر بالتوكل وتفويض الأمر إلى الله، وهو جزء من آية قرآنية.", dhikrSource: "سورة التوبة، الآية ١٢٩.", storyTitle: "الثبات في الغار", story: "في الهجرة، طمأن النبي ﷺ صاحبه في الغار بقوله: «لا تحزن إن الله معنا»، فكان الموقف درسًا في الثقة بالله مع الأخذ بالأسباب.", storySource: "سورة التوبة، الآية ٤٠." },
    { ayahRef: "آل عمران · ١٥٩", ayah: "فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ", reflection: "التوكل لا يلغي التفكير والمشاورة؛ بل يأتي بعد بذل السبب والعزم.", value: "التوكل", meaning: "خذ بالأسباب المتاحة، ثم فوّض النتيجة إلى الله.", step: "أنجز خطوة مؤجلة، ولا تشترط ضمان النتيجة قبل البدء.", dhikr: "اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ", dhikrNote: "دعاء نبوي جامع للاستعانة على العبادة.", dhikrSource: "سنن أبي داود ١٥٢٢؛ والنسائي ١٣٠٣.", storyTitle: "الرفق بعد أُحد", story: "بعد أُحد، وجّه القرآن النبي ﷺ إلى اللين والعفو والمشاورة؛ فالقوة لا تنافي الرحمة.", storySource: "سورة آل عمران، الآية ١٥٩." },
    { ayahRef: "إبراهيم · ٧", ayah: "لَئِنْ شَكَرْتُمْ لَأَزِيدَنَّكُمْ", reflection: "الشكر اعتراف بالنعمة بالقلب واللسان، واستعمال لها فيما يرضي الله.", value: "الامتنان", meaning: "انظر لما لديك قبل أن تنشغل بما ينقصك.", step: "اشكر شخصًا أحسن إليك، وادعُ له بظهر الغيب.", dhikr: "الْحَمْدُ لِلَّهِ", dhikrNote: "كلمة ثناء على الله، تستحق أن تُقال بقلب حاضر لا كعادة آلية.", dhikrSource: "القرآن الكريم؛ وتتكرر في افتتاح الفاتحة.", storyTitle: "الاعتراف بالفضل", story: "من هدي الإسلام أن يُشكر المحسن؛ قال النبي ﷺ: «لا يشكر الله من لا يشكر الناس».", storySource: "سنن أبي داود ٤٨١١؛ جامع الترمذي ١٩٥٤." },
    { ayahRef: "الزمر · ٥٣", ayah: "لَا تَقْنَطُوا مِنْ رَحْمَةِ اللَّهِ", reflection: "باب التوبة مفتوح، والرجوع إلى الله يبدأ بصدق الندم والعزم على الإصلاح.", value: "التوبة", meaning: "لا تسمح لخطأ سابق أن يمنعك من بداية صحيحة.", step: "استغفر الله، وردّ حقًا أو أصلح أمرًا تستطيع إصلاحه.", dhikr: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ", dhikrNote: "كان النبي ﷺ يكثر من الاستغفار والتوبة في يومه.", dhikrSource: "صحيح البخاري ٦٣٠٧؛ وصحيح مسلم ٢٧٠٢.", storyTitle: "الاستغفار المتجدد", story: "أخبر النبي ﷺ أنه يستغفر الله ويتوب إليه في اليوم أكثر من سبعين مرة؛ وفي ذلك تعليم لدوام الرجوع إلى الله.", storySource: "صحيح البخاري، حديث ٦٣٠٧." },
    { ayahRef: "طه · ١١٤", ayah: "وَقُلْ رَبِّ زِدْنِي عِلْمًا", reflection: "طلب العلم عبادة تحتاج تواضعًا وصبرًا وعملًا بما نتعلم.", value: "طلب العلم", meaning: "كل معلومة نافعة مسؤولية؛ تعلّمها وتثبت من مصدرها ثم اعمل بها.", step: "اقرأ صفحة موثوقة، واكتب فائدة واحدة فهمتها.", dhikr: "رَبِّ زِدْنِي عِلْمًا", dhikrNote: "دعاء قرآني بطلب الزيادة من العلم النافع.", dhikrSource: "سورة طه، الآية ١١٤.", storyTitle: "طريق العلم", story: "جعل النبي ﷺ سلوك طريق العلم سببًا لليسر إلى الجنة، فطلب العلم رحلة مستمرة وليست محطة عابرة.", storySource: "صحيح مسلم، حديث ٢٦٩٩." }
  ];
  protected readonly today = this.dailyContent[Math.floor(Date.now() / 86400000) % this.dailyContent.length];
  protected readonly features = [
    { icon: '۞', title: 'القرآن الكريم', description: 'قراءة عثمانية وتفسير وتدبر الآيات', href: '/quran' },
    { icon: '✧', title: 'أسماء الله الحسنى', description: 'الأسماء ومعانيها وشروحها ومصادرها', href: '/asma' },
    { icon: '◉', title: 'الأذكار والأدعية', description: 'أوراد اليوم والأدعية المأثورة', href: '/azkar' },
    { icon: '❞', title: 'الحديث النبوي', description: 'الأحاديث ومصادرها ودرجاتها', href: '/hadith' },
    { icon: '☼', title: 'السيرة النبوية', description: 'خط زمني للأحداث والشخصيات', href: '/seerah' },
    { icon: '♧', title: 'الصحابة', description: 'سير الصحابة والصحابيات', href: '/companions' },
    { icon: '⌘', title: 'المكتبة الإسلامية', description: 'الأنبياء والتابعون والأماكن والسنة', href: '/library' },
    { icon: '◌', title: 'المسبحة الذكية', description: 'جلسات ذكر وعداد تفاعلي', href: '/tasbeeh' },
  ];
}

@Component({
  standalone: true,
  template: `
    <section class="content-page" dir="rtl">
      <header class="page-hero"><span class="eyebrow">مِشكاة · {{ title }}</span><h1>{{ title }}</h1><p>{{ description }}</p></header>
      @if (title === 'الأذكار والأدعية') { <nav class="subnav"><a href="/azkar">الأذكار</a><a href="/duas">الأدعية المأثورة</a></nav> }
      @if (title === 'المكتبة الإسلامية') { <nav class="journey-links"><a href="/prophets">قصص الأنبياء</a><a href="/tabiun">التابعون</a><a href="/places">الأماكن التاريخية</a><a href="/sunnah">السنة النبوية</a></nav> }
      @if (endpoint) {
        <label class="content-search"><span>⌕</span><input type="search" [value]="query()" (input)="query.set($any($event.target).value)" placeholder="ابحث داخل المحتوى..." /></label>
        @if (loading()) { <p class="state">جارٍ تحميل المحتوى...</p> }
        @if (error()) { <p class="state error">{{ error() }}</p> }
        <div class="record-grid">
          @for (record of filteredRecords(); track record._id || record.slug || record.order) {
            <article class="record">
              <span class="record-kicker">{{ record.category?.nameArabic || record.section || record.period?.titleArabic || record.source?.book || title }}</span>
              <h2>{{ recordTitle(record) }}</h2>
              <p class="arabic" [class.long-text]="isLong(recordBody(record))">{{ recordBody(record) }}</p>
              @if (record.translation || record.summary || record.description) { <p class="secondary">{{ record.translation || record.summary || record.description }}</p> }
              @if (record.repeatCount) { <small class="repeat">التكرار: {{ record.repeatCount }} مرات</small> }
              @if (record.reference?.title || record.source?.reference) { <small class="source">المصدر: {{ record.reference?.title || record.source?.book }} {{ record.source?.reference || '' }}</small> }
              @if (record.video?.url || record.videoUrl) { <a class="source-link" [href]="record.video?.url || record.videoUrl" target="_blank" rel="noopener noreferrer">مشاهدة المادة المرئية ↗</a> }
            </article>
          }
        </div>
        @if (!loading() && !error() && filteredRecords().length === 0) { <div class="empty"><span>✧</span><strong>لا يوجد محتوى منشور للعرض حاليًا</strong><small>سيظهر المحتوى هنا بمجرد نشره من قاعدة البيانات.</small></div> }
      } @else {
        <div class="interactive-panel">
          @if (kind === 'tasbeeh') {
            <div class="counter">{{ count() }}</div><p>خُذ لحظة هادئة وابدأ ذكرك.</p>
            <div class="counter-actions"><button type="button" (click)="increment()">سبّح باللمس</button><button type="button" class="reset" (click)="count.set(0)">إعادة ضبط</button></div>
            <button type="button" class="voice-button" (click)="toggleVoice()">{{ voiceListening() ? 'إيقاف العدّ الصوتي' : 'ابدأ العدّ الصوتي' }}</button>
            <p class="counter-hint">انطق الذكر بوضوح: سبحان الله، الحمد لله، الله أكبر، لا إله إلا الله.</p>
            @if (voiceMessage()) { <small class="voice-message" role="status">{{ voiceMessage() }}</small> }
          } @else if (kind === 'library') {
            <div class="journey-links"><a href="/prophets">قصص الأنبياء</a><a href="/tabiun">التابعون</a><a href="/places">الكعبة والأقصى والمسجد النبوي</a><a href="/sunnah">السنة النبوية</a></div>
          } @else if (kind === 'favorites') {
            @if (savedAyahs().length) {
              <div class="saved-list">
                @for (saved of savedAyahs(); track saved.surahNumber + '-' + saved.ayahNumber) {
                  <article class="record"><span class="record-kicker">سورة {{ saved.surahNumber }} · الآية {{ saved.ayahNumber }}</span><p class="arabic">{{ saved.textUthmani }}</p><div class="saved-actions"><a href="/quran">العودة للقرآن</a><button type="button" (click)="removeSaved(saved)">إزالة من المحفوظات</button></div></article>
                }
              </div>
            } @else { <strong>لم تحفظ آيات بعد</strong><p>استخدمي زر «حفظ الآية» أثناء القراءة لتجديها هنا.</p><a href="/quran">ابدئي القراءة</a> }
          } @else {
            <strong>مرحبًا بك في مِشكاة</strong><p>سجّل الدخول للوصول إلى مساحتك الشخصية ومتابعة ما تحفظه.</p>
          }
        </div>
      }
    </section>
  `,
  styles: [`.explore-search{display:flex;gap:9px;margin:12px 0}.explore-search label{display:flex;align-items:center;gap:10px;flex:1;padding:0 14px;border:1px solid var(--line);border-radius:11px;background:var(--surface);font-size:11px;color:var(--accent)}.explore-search input{width:100%;min-width:0;border:0;outline:0;background:transparent;padding:12px 0;color:var(--text);font:inherit}.explore-search button{border:0;border-radius:10px;padding:0 17px;background:#75485f;color:white;font-size:11px;cursor:pointer}.explore-search button:disabled{opacity:.6}.search-error{font-size:11px;color:#b44e58}.meaning-results{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.meaning-group{padding:14px;border:1px solid var(--line);border-radius:13px;background:var(--surface)}.meaning-group h3{font:700 17px 'Amiri',serif;margin:0 0 8px}.meaning-group p{font:14px/1.8 'Amiri',serif;color:var(--muted);border-bottom:1px solid var(--line);padding-bottom:7px}.meaning-group a{font-size:10px;color:var(--accent);text-decoration:none}@media(max-width:760px){.meaning-results{grid-template-columns:1fr}.explore-search{flex-wrap:wrap}.explore-search button{min-height:42px}}
    :host{display:block;color:var(--text)}.content-page{display:grid;gap:17px}.page-hero{padding:30px 32px;border-radius:20px;background:linear-gradient(120deg,#56364b,#81566f 65%,#b17b8f);color:#fff}.eyebrow{font-size:11px;color:#f2dce6}.page-hero h1{font:700 34px 'Amiri',serif;margin:7px 0}.page-hero p{margin:0;color:#f6eaf0;font-size:12px;line-height:2}
    .content-search{display:flex;align-items:center;gap:10px;padding:0 15px;min-height:45px;border:1px solid var(--line);border-radius:11px;background:var(--surface);color:var(--muted)}.content-search input{width:100%;border:0;outline:0;background:transparent;color:var(--text);font:inherit;font-size:12px}
    .record-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}.record{padding:19px;border:1px solid var(--line);border-radius:15px;background:var(--surface);min-width:0}.record-kicker{font-size:10px;color:var(--accent)}.record h2{font:700 20px 'Amiri',serif;margin:8px 0;color:var(--text)}.arabic{font:20px/2 'Amiri',serif;white-space:pre-line;color:var(--text)}.long-text{font-size:17px}.secondary{font-size:12px;line-height:1.9;color:var(--muted)}.repeat,.source{display:block;margin-top:8px;font-size:10px;color:var(--muted)}.source-link{display:inline-block;margin-top:10px;color:var(--accent);font-size:11px;text-decoration:none}
    .state,.empty{text-align:center;padding:35px;color:var(--muted);font-size:12px}.error{color:#b44e58}.empty{display:grid;justify-items:center;gap:8px;border:1px dashed var(--line);border-radius:15px;background:var(--surface)}.empty span{font-size:28px;color:var(--accent)}.empty small{font-size:10px}
    .interactive-panel{display:grid;justify-items:center;gap:12px;min-height:320px;padding:35px;border:1px solid var(--line);border-radius:18px;background:var(--surface);text-align:center}.interactive-panel p{color:var(--muted);font-size:12px}.counter{display:grid;place-items:center;width:170px;height:170px;border:8px solid #eadbe3;border-radius:50%;background:#f8f0f4;color:#70465e;font:700 55px 'Amiri',serif}.counter-actions{display:flex;gap:10px}.counter-actions button{border:0;border-radius:10px;padding:12px 26px;background:#70465e;color:white;cursor:pointer}.counter-actions .reset{background:#f0e4ea;color:#70465e} .counter-hint{font:18px 'Amiri',serif!important}.voice-button{border:1px solid #80536d;border-radius:10px;padding:10px 18px;background:#fff;color:#70465e;cursor:pointer}.voice-message{font-size:10px;color:var(--muted)}.subnav,.journey-links{display:flex;gap:9px;flex-wrap:wrap}.subnav a,.journey-links a{padding:10px 14px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--accent);font-size:11px;text-decoration:none}
    @media(max-width:650px){.record-grid{grid-template-columns:1fr}.page-hero{padding:23px}.page-hero h1{font-size:29px}}
  `]
})
export class SectionPage {
  private readonly route = inject(ActivatedRoute);
  private readonly http = inject(HttpClient);
  private readonly journey = inject(JourneyStorageService);
  protected readonly savedAyahs = signal<SavedAyah[]>([]);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  protected readonly title = String(this.route.snapshot.data['title'] ?? 'القسم');
  protected readonly description = String(this.route.snapshot.data['description'] ?? '');
  protected readonly endpoint = String(this.route.snapshot.data['endpoint'] ?? '');
  protected readonly kind = String(this.route.snapshot.data['kind'] ?? '');
  protected readonly query = signal('');
  protected readonly records = signal<any[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected readonly count = signal(0);
  protected readonly voiceListening = signal(false);
  protected readonly voiceMessage = signal('');
  private recognition: any = null;

  constructor() {
    if (!this.browser) return;
    if (this.kind === 'favorites') {
      this.savedAyahs.set(this.journey.getSavedAyahs());
      return;
    }
    if (!this.endpoint) return;
    this.loading.set(true);
    this.http.get<any>('http://localhost:5000/api/v1' + this.endpoint).subscribe({
      next: (response) => {
        const list = Array.isArray(response) ? response : Array.isArray(response?.data) ? response.data : Array.isArray(response?.items) ? response.items : Array.isArray(response?.events) ? response.events : [];
        if (this.endpoint === '/seerah/periods') {
          this.http.get<any>('http://localhost:5000/api/v1/seerah/events?page=1&limit=100').subscribe({
            next: eventsResponse => {
              const events = Array.isArray(eventsResponse?.events) ? eventsResponse.events : [];
              this.records.set([...list, ...events]);
              this.loading.set(false);
            },
            error: () => { this.records.set(list); this.loading.set(false); }
          });
        } else {
          this.records.set(list);
          this.loading.set(false);
        }
      },
      error: () => { this.loading.set(false); this.error.set('تعذّر تحميل المحتوى. تأكدي من تشغيل الخادم ووجود بيانات منشورة.'); }
    });
  }
  protected filteredRecords(): any[] {
    const q = this.query().trim().toLocaleLowerCase();
    return q ? this.records().filter(item => JSON.stringify(item).toLocaleLowerCase().includes(q)) : this.records();
  }
  protected recordTitle(item: any): string { return item.nameArabic || item.titleArabic || item.title || item.titleEnglish || item.nameEnglish || item.slug || 'محتوى من مِشكاة'; }
  protected recordBody(item: any): string { return item.text || item.textArabic || item.contentArabic || item.explanation || item.summary || item.description || item.meaning || 'تفاصيل هذا المحتوى ستظهر عند فتحه.'; }
  protected isLong(value: string): boolean { return value.length > 420; }
  protected increment(): void { this.count.update(value => value + 1); }
  protected removeSaved(item: SavedAyah): void { this.journey.removeSavedAyah(item.surahNumber, item.ayahNumber); this.savedAyahs.set(this.journey.getSavedAyahs()); }
  protected toggleVoice(): void {
    if (this.voiceListening()) {
      this.recognition?.stop();
      this.voiceListening.set(false);
      return;
    }
    const SpeechRecognition = (globalThis as any).SpeechRecognition || (globalThis as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      this.voiceMessage.set('التعرّف الصوتي غير مدعوم في هذا المتصفح. استخدمي العدّ باللمس.');
      return;
    }
    const recognition = new SpeechRecognition();
    this.recognition = recognition;
    recognition.lang = 'ar-EG';
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.onstart = () => { this.voiceListening.set(true); this.voiceMessage.set('أستمع للذكر فقط؛ لن أعدّ الكلام غير المطابق.'); };
    recognition.onresult = (event: any) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (!event.results[i].isFinal) continue;
        const phrase = String(event.results[i][0]?.transcript ?? '').replace(/[ًٌٍَُِّْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/\s+/g, ' ').trim();
        const accepted = ['سبحان الله', 'الحمد لله', 'الله اكبر', 'لا اله الا الله'];
        if (accepted.includes(phrase)) this.count.update(value => value + 1);
      }
    };
    recognition.onerror = () => { this.voiceMessage.set('تعذّر التعرّف على الصوت. تحققي من إذن الميكروفون.'); this.voiceListening.set(false); };
    recognition.onend = () => this.voiceListening.set(false);
    try { recognition.start(); } catch { this.voiceMessage.set('تعذّر بدء الميكروفون.'); this.voiceListening.set(false); }
  }
}


import { ChangeDetectionStrategy } from '@angular/core';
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
                    <button class="tafsir-button" type="button" (click)="toggleAyah(ayah)">{{ isAyahSaved(ayah) ? 'إزالة الحفظ' : 'حفظ الآية' }}</button>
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
          <section class="personal-note"><label for="ayah-note">ملاحظتك الخاصة على الآية</label><textarea id="ayah-note" rows="3" [value]="activeNote()" (input)="activeNote.set($any($event.target).value)" placeholder="اكتب تدبرًا أو فائدة تريد الرجوع إليها..."></textarea><button type="button" (click)="saveActiveNote()">حفظ الملاحظة</button><small>{{ noteMessage() }}</small></section>
        </section>
      </div>
    }
  `,
  styles: [`
    :host { display:block; --quran-accent:#80536D; --quran-gold:#C18D2C; color:var(--text); }
    .quran-page { display:grid; gap:18px; }.quran-heading { display:flex; justify-content:space-between; align-items:center; padding:28px 32px; border-radius:18px; color:#fff; background:linear-gradient(115deg,#56364B,#81566F 70%,#B17B8F); }.eyebrow { color:#80536D; font-size:11px; font-weight:700; }.quran-heading .eyebrow { color:#DDF4EA; }.quran-heading h1 { font:700 36px 'Amiri',serif; margin:8px 0; }.quran-heading p { color:#E5F3EC; font-size:12px; line-height:1.9; margin:0; }.quran-seal { width:78px; height:78px; display:grid; place-items:center; border:1px solid #ffffff55; border-radius:50%; color:#F2C45C; font-size:48px; }
    .quran-tools { display:flex; gap:10px; }.search-box { display:flex; align-items:center; gap:10px; flex:1; padding:0 15px; min-height:46px; border:1px solid var(--line); border-radius:11px; background:var(--surface); color:var(--muted); }.search-box span { font-size:24px; }.search-box input,.surah-filter input { width:100%; border:0; outline:0; background:transparent; color:var(--text); font:inherit; font-size:12px; }.clear-button { border:1px solid var(--line); border-radius:10px; padding:0 15px; background:var(--surface); color:var(--accent); cursor:pointer; font-size:12px; }
    .quran-layout { display:grid; grid-template-columns:270px minmax(0,1fr); gap:16px; align-items:start; }.surah-panel,.reading-panel { border:1px solid var(--line); border-radius:15px; background:var(--surface); overflow:hidden; }.panel-heading { display:flex; justify-content:space-between; align-items:center; padding:17px 16px 10px; }.panel-heading h2,.results-heading h2 { margin:0; font:700 20px 'Amiri',serif; }.panel-heading span,.results-heading span { color:var(--muted); font-size:10px; }.surah-filter { display:block; margin:0 12px 10px; padding:10px; border-radius:8px; background:var(--surface-soft); }.surah-list { max-height:680px; overflow:auto; padding:0 8px 8px; }.surah-item { width:100%; display:flex; align-items:center; gap:10px; padding:10px 8px; border:0; border-radius:9px; background:transparent; color:var(--text); text-align:right; cursor:pointer; }.surah-item:hover,.surah-item.active { background:var(--surface-soft); }.surah-number { display:grid; place-items:center; width:30px; height:30px; flex:0 0 30px; border:1px solid var(--line); border-radius:9px; color:var(--accent); font-size:11px; }.surah-name { display:grid; gap:2px; flex:1; }.surah-name strong { font-size:12px; }.surah-name small,.surah-count { color:var(--muted); font-size:9px; }.surah-count { padding:4px 6px; border-radius:6px; background:var(--surface-soft); }
    .reading-panel { padding:18px; }.surah-header { text-align:center; padding:15px 10px 24px; border-bottom:1px solid var(--line); }.surah-header h2 { margin:7px 0 2px; font:700 30px 'Amiri',serif; color:var(--accent-strong); }.surah-header p { margin:0; color:var(--muted); font-size:10px; }.basmala { margin-top:22px; font:24px 'Amiri',serif; color:var(--text); }.ayah-card { padding:17px 5px; border-bottom:1px solid var(--line); }.ayah-card:last-child { border-bottom:0; }.ayah-meta { display:flex; justify-content:space-between; color:var(--muted); font-size:9px; }.ayah-text { margin:15px 0; font:26px/2.15 'Amiri',serif; text-align:justify; color:var(--text); }.ayah-actions { display:flex; justify-content:flex-end; align-items:center; gap:12px; }.tafsir-button { border:1px solid var(--line); border-radius:7px; padding:6px 11px; background:var(--surface-soft); color:var(--accent-strong); font-size:10px; cursor:pointer; }.sajda-tag { color:#98753c; font-size:10px; }.reading-empty { display:grid; justify-items:center; padding:100px 20px; text-align:center; }.reading-empty span { font-size:48px; color:var(--quran-gold); }.reading-empty h2 { font:700 25px 'Amiri',serif; }.reading-empty p { color:var(--muted); font-size:12px; }.state-message { padding:20px; text-align:center; color:var(--muted); font-size:12px; }.error { color:#b44e58; }.results-heading { display:flex; justify-content:space-between; align-items:center; }.search-result { padding:18px; margin-bottom:10px; border:1px solid var(--line); border-radius:12px; background:var(--surface); }.search-result .ayah-text { margin:12px 0; }.empty-filter { padding:12px; color:var(--muted); font-size:11px; text-align:center; }
    .modal-backdrop { position:fixed; inset:0; z-index:20; display:grid; place-items:center; padding:18px; background:#17121dcc; }.tafsir-modal { position:relative; width:min(620px,100%); max-height:85vh; overflow:auto; padding:28px; border-radius:17px; background:var(--surface); color:var(--text); }.modal-close { position:absolute; left:18px; top:14px; border:0; background:transparent; color:var(--muted); font-size:27px; cursor:pointer; }.tafsir-modal h2 { margin:7px 0 15px; font:700 26px 'Amiri',serif; }.modal-ayah { padding:14px; border-radius:10px; background:var(--surface-soft); font:21px/2 'Amiri',serif; }.tafsir-entry { padding:15px 0; border-bottom:1px solid var(--line); }.tafsir-entry h3 { margin:0 0 3px; font-size:13px; }.tafsir-entry small { color:var(--muted); }.tafsir-entry p { font:17px/2 'Amiri',serif; white-space:pre-line; } .personal-note{display:grid;gap:8px;margin-top:18px;padding-top:15px;border-top:1px solid var(--line)}.personal-note label{font-size:11px;font-weight:700}.personal-note textarea{width:100%;resize:vertical;padding:10px;border:1px solid var(--line);border-radius:9px;background:var(--surface-soft);color:var(--text);font:12px/1.8 'Cairo',sans-serif}.personal-note button{justify-self:start;border:0;border-radius:8px;padding:8px 13px;background:var(--accent);color:white;font-size:10px;cursor:pointer}.personal-note small{color:var(--muted);font-size:10px}
    @media(max-width:850px) { .quran-layout { grid-template-columns:220px minmax(0,1fr); gap:10px; }.reading-panel { padding:12px; }.ayah-text { font-size:23px; } }
    @media(max-width:650px) { .quran-heading { padding:22px; }.quran-heading h1 { font-size:29px; }.quran-seal { width:55px; height:55px; font-size:34px; }.quran-layout { grid-template-columns:1fr; }.surah-list { display:flex; gap:5px; max-height:none; overflow-x:auto; padding:0 8px 10px; }.surah-item { width:auto; min-width:125px; }.surah-filter { margin-bottom:8px; }.ayah-text { font-size:22px; }.tafsir-modal { padding:23px 18px; } }
  `]
})
export class QuranPage {
  private readonly api = inject(QuranApiService);
  private readonly journey = inject(JourneyStorageService);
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
  protected readonly activeNote = signal('');
  protected readonly noteMessage = signal('');
  private searchTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    if (!this.isBrowser) return;
    this.api.getSurahs().subscribe({
      next: (response) => {
        this.surahs.set(response.data ?? []);
        this.loading.set(false);
        const lastRead = this.journey.getLastRead();
        const initial = response.data?.find((item) => item.surahNumber === lastRead?.surahNumber) ?? response.data?.[0];
        if (initial) {
          this.selectSurah(initial);
          if (lastRead && initial.surahNumber === lastRead.surahNumber) {
            this.journey.saveLastRead(lastRead.surahNumber, lastRead.ayahNumber);
          }
        }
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
    this.journey.saveLastRead(surah.surahNumber, 1);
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

  protected isAyahSaved(ayah: Ayah): boolean { return this.journey.isAyahSaved(ayah.surahNumber, ayah.ayahNumber); }

  protected toggleAyah(ayah: Ayah): void {
    this.journey.toggleAyah({ surahNumber: ayah.surahNumber, ayahNumber: ayah.ayahNumber, textUthmani: ayah.textUthmani });
  }

  protected openTafsir(ayah: Ayah): void {
    this.journey.saveLastRead(ayah.surahNumber, ayah.ayahNumber);
    this.activeAyah.set(ayah);
    this.activeNote.set(this.journey.getNote(ayah.surahNumber, ayah.ayahNumber));
    this.noteMessage.set('');
    this.tafsirOpen.set(true);
    this.tafsirLoading.set(true);
    this.tafsirItems.set([]);
    this.tafsirError.set('');
    this.api.getAyahTafsir(ayah.surahNumber, ayah.ayahNumber).subscribe({
      next: (response) => { this.tafsirItems.set(response.data ?? []); this.tafsirLoading.set(false); },
      error: () => { this.tafsirLoading.set(false); this.tafsirError.set('تعذّر تحميل التفسير حاليًا.'); },
    });
  }

  protected saveActiveNote(): void {
    const ayah = this.activeAyah();
    if (!ayah) return;
    this.journey.saveNote(ayah.surahNumber, ayah.ayahNumber, this.activeNote());
    this.noteMessage.set('تم حفظ الملاحظة على هذا الجهاز.');
  }

  protected closeTafsir(): void { this.tafsirOpen.set(false); }
}
