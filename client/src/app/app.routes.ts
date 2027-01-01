import { Routes } from '@angular/router';
import { HomePage, SectionPage } from './pages';

export const routes: Routes = [
  { path: '', component: HomePage, title: 'مشكاة | الرئيسية' },
  { path: 'quran', component: SectionPage, data: { title: 'القرآن الكريم', description: 'تصفّح سور القرآن الكريم، واقرأ الآيات مع التفسير.' }, title: 'القرآن الكريم | مشكاة' },
  { path: 'asma', component: SectionPage, data: { title: 'أسماء الله الحسنى', description: 'تعرّف إلى أسماء الله الحسنى ومعانيها وشروحها.' }, title: 'أسماء الله الحسنى | مشكاة' },
  { path: 'azkar', component: SectionPage, data: { title: 'الأذكار والأدعية', description: 'أذكار الصباح والمساء والأدعية المأثورة.' }, title: 'الأذكار والأدعية | مشكاة' },
  { path: 'hadith', component: SectionPage, data: { title: 'الحديث النبوي', description: 'تصفّح الأحاديث النبوية والقدسية مع درجاتها ومصادرها.' }, title: 'الحديث النبوي | مشكاة' },
  { path: 'seerah', component: SectionPage, data: { title: 'السيرة النبوية', description: 'رحلة مرتبة زمنيًا في سيرة النبي ﷺ وأحداثها.' }, title: 'السيرة النبوية | مشكاة' },
  { path: 'companions', component: SectionPage, data: { title: 'الصحابة', description: 'سير الصحابة والصحابيات ومواقفهم وأحداث حياتهم.' }, title: 'الصحابة | مشكاة' },
  { path: 'library', component: SectionPage, data: { title: 'المكتبة الإسلامية', description: 'مكتبة للأنبياء والتابعين والمعالم والسنة النبوية.' }, title: 'المكتبة الإسلامية | مشكاة' },
  { path: 'tasbeeh', component: SectionPage, data: { title: 'المسبحة الذكية', description: 'مساحة التسبيح الذكي بالصوت والإيماءات.' }, title: 'المسبحة الذكية | مشكاة' },
  { path: 'favorites', component: SectionPage, data: { title: 'محفوظاتي', description: 'مفضلتك ومواضع القراءة والتقدم المحفوظ.' }, title: 'محفوظاتي | مشكاة' },
  { path: 'login', component: SectionPage, data: { title: 'تسجيل الدخول', description: 'سجّل الدخول للوصول إلى مساحتك الشخصية.' }, title: 'تسجيل الدخول | مشكاة' },
  { path: '**', redirectTo: '' },
];