# External source catalog

هذا المرجع يشرح كيف يستفيد الـ AI من المستودعات الخارجية دون تحويل skill إلى جامع مكونات.

## طبقات المصدر

صنّف كل نتيجة قبل استعمالها: `primitive` لحركة منخفضة المستوى، `component` لعنصر قابل للتخصيص، `scene` لتكوين يحمل رسالة، `template` لبنية فيديو كاملة، `engine` لمحرك، و`workflow` لطريقة عمل agent. لا تستخدم template كأنه primitive، ولا تستخدم engine كأنه scene.

## ترتيب البحث

ابدأ من الفهرس أو catalog إن كان المصدر يملكه. في Remocn استخدم `Use for` و`Avoid for` وvibe وLength قبل فتح صفحة العنصر. في Remotion Bits ابحث بالنتيجة البصرية، ثم اقرأ example وmetadata وdependency graph. في Opus استخدم `roles`, `useFor`, `bestLength`, `formats`, `loopable`, `weight`, و`pairsWith`. إذا لم توجد metadata، اعتبر المصدر code-only ولا تقدمه كاختيار مؤكد.

## قاعدة example-first

قبل كتابة primitive جديد، ابحث عن مثال كامل قريب من شكل المشهد. خذ منه composition shape والتوقيت والعلاقات، لا اللون أو الهوية أو النص. ارفض المثال إذا كان wall-clock CSS، أو يعتمد على `Math.random()`، أو لا يمكن seek إلى frame محدد، أو يملك license غير محسوم.

## بطاقة المصدر الإلزامية

لكل عنصر مرشح سجّل: repository، URL، path، license، layer، category، roles، use_for، avoid_for، own duration، fps basis، timing model، inherited properties، formats، inputs، preview evidence، known risks، وQA checks. استخدم `research/catalog-schema.md` كمرجع الحقول.

## قاعدة القرار

لا يختار الـ AI عنصرًا لأن اسمه جذاب أو لأن preview جميل. يجب أن يجيب العنصر عن سؤالين: ما الرسالة التي يدفعها إلى الأمام؟ وما الذي سيسلمه بصريًا أو معنويًا إلى beat التالي؟ إذا لم توجد إجابة، يصنف العنصر كـ decoration ويُرفض في المشهد الأساسي.

## التوافق مع المحرك الحالي

المحرك الحالي frame-deterministic Canvas ويحتاج `render(frame)`. لذلك لا تُدخل React hooks أو wall-clock animations أو WebGL runtime أو stateful browser player مباشرة. اكتب adapter صغيرًا فقط إذا فشل benchmark محدد، وسجّل المصدر والرخصة واختبار frames قبل الدمج.

## ترتيب المصادر الحالي

- Remocn/remocn: التخطيط، component selection، storyboard، visual review.
- remotion-bits: searchable catalog، examples، dependencies، MCP/CLI pattern.
- Opus Motion Library: scene vocabulary، roles، recipes، formats، props metadata.
- Motion Canvas: hierarchy، scene graph، parent-child continuity.
- flubber وsvg-path-properties: path geometry وmorph لاحقًا.
- Remotion official skills: API correctness، rendering، markup.
- React Bits وMagic UI: UI vocabulary فقط ما لم يثبت توافق runtime والترخيص.

الدراسة التفصيلية والمصادر الأصلية موجودة خارج skill في `research/repository-studies-2026-12.md`.
