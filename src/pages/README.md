آخر تحديث: 2026-12-22

# صفحات HTML، كل صفحة في فولدر فيه index.html وmain.tsx

- `home/` بتتنشر `index.html`، والباقي `/<name>.html` (`tools/pages-plugin.ts`). الـ head المشترك متكتوب هناك مرة واحدة.
- `main.tsx` بيشغّل التطبيق، و`<Name>Page.tsx` بيجمّع الـ features. منطق المتعلم مكانه `features/`.
- `_shared/` كود مشترك بين الصفحات (`AppShell` إطار صفحات التصفّح ورقم المراجعة)، و`gallery/` للتطوير بس ومابتتنشرش.
