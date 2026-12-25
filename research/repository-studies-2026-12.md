# Open-source repository studies — المرحلة الأولى

> **الحالة:** دراسة بحثية، لا يوجد نسخ كود إلى skill حتى الآن.
>
> **قاعدة القراءة:** تم فحص صفحة المستودع، شجرة الملفات، ملفات الرخصة، وثائق التشغيل، وأمثلة كود فعلية من النسخ المحلية في `a temporary local research checkout/`. المخرجات المرئية تُعامل كدليل جودة اتجاهي، لا كضمان أن كل عنصر صالح لكل قصة.
>
> **تاريخ اللقطة:** 2026-12-25.

## 1. Remocn/remocn-collections

- **الرابط:** https://github.com/Remocn/remocn-collections
- **التصنيف:** gallery + أمثلة فيديو مولدة + registry-facing Remotion project.
- **التحقق من الاسم:** الاسم صحيح، وليس خطأً إملائيًا لـ Remotion. المستودع مرتبط بمنظومة Remocn.
- **النشاط والبنية:** 71 commit عند الفحص. يحتوي `.agents/skills/remocn/` و`.claude/skills/` و`src/` و`public/` و`scripts/` و`registry.json` و`remotion.config.ts` وملفات lessons.
- **الرخصة:** صفحة GitHub التي تمت قراءتها لم تعرض ملف `LICENSE` واضحًا في المستوى الأعلى؛ لذلك يصنف المصدر **غير محسوم الترخيص** حتى يتم التحقق من كل ملف قبل أي اقتباس أو نسخ. وجود مكونات مفتوحة المصدر في منظومة Remocn لا يعني تلقائيًا أن كل كود هذا المستودع مرخص MIT.
- **ما يخرجه:** معرض فيديوهات لكل منها prompt ومصدر وطريقة إدخال إلى المشروع. الهدف المعلن هو إظهار هل يستطيع agent إنتاج فيديو ذي لغة بصرية خاصة لا مجرد تبديل النص.
- **القيمة البحثية:** عالية جدًا في دراسة العلاقة بين brief → prompt → storyboard → code → video، وفي استخراج أخطاء الإنتاج الحقيقية من `LESSONS.md` و`TEXT-JITTER.md`.
- **ما تمت قراءته فعليًا:**
  - `LESSONS.md`: قواعد اختيار المشهد، الاستمرارية، الهوية، التوقيت، text jitter، WebGL، CSS traps، rendering وQA.
  - `TEXT-JITTER.md`: فصل travel عن opacity/blur عند نهاية منحنى الحركة لتجنب قفزات rasterized text.
  - `package.json`: Remotion 4.0.481، `@remotion/paths`، `@remotion/three`، `motion`، `culori`، React Three Fiber، WebGL shader packages.
  - أمثلة registry فعلية مثل `registry/remocn-icons/icon-activity/index.tsx` وملف config المرتبط بها.
- **أنماط الكود المهمة:**
  - المكوّن يملك `TIMINGS` واضحة، ثم يستعمل `useIconAnimation` و`interpolate` مع `clamp`.
  - الأيقونة تتكون من مسارين منفصلين: draw ثم action؛ وهذا أفضل من جعل كل الحركة قناة واحدة.
  - config يعلن `durationInFrames` وخصائص التحكم وقيودها، مما يجعل العنصر قابلًا للفهرسة وواجهات التخصيص.
- **قواعد الحركة المستخلصة:**
  - الحركة لا تبدأ من قرار بصري عام؛ بل من عنصر له معنى، مدة، وموضع في الـ beat.
  - لا تظهر كل البطاقات في الإطار نفسه؛ التركيز واحد لكل beat.
  - لا تستخدم `Math.random()`؛ العشوائية seeded.
  - يجب ألا يكون آخر frame خروجًا مفاجئًا للعلامة؛ الـ outro لقطة قابلة للتجميد.
  - المورف الحقيقي يحتاج تطبيع المسارات، توحيد winding، ومحاذاة phase قبل interpolation.
- **QA:** scene reviewer يرندر entry/settled/end لكل beat ويفحص clipping، contrast، empty frames، jumps، low-quality defaults، وanti-patterns. الدروس تحتوي أيضًا فحوص pixel-level وcontact sheets وWebGL `--gl=angle`.
- **ما ندمجه في skill:**
  1. `research/lessons/` كمعرفة QA ومشاكل حقيقية.
  2. نموذج `component config` و`duration/props` كمرجع metadata، لا كنسخ كود.
  3. قواعد text jitter، continuity، brand fidelity، وrender verification.
  4. مفهوم component page: `Use for` / `Avoid for` / props / length قبل الاختيار.
- **ما نرفضه:**
  - اعتبار gallery دليلًا أن كل فيديو احترافي قابل للتعميم.
  - نسخ عناصر أو دروس قبل حسم الترخيص.
  - استخدام gallery كبديل عن art direction؛ بعض الأمثلة تثبت pipeline لا جودة كل قرار.
- **مخاطر الاعتماد:** مصدر حي ومتغير، بعض الوثائق بعيدة عن الكود، ومكونات WebGL/Three تحتاج إعداد render خاص. كما أن كثرة العناصر قد تحول skill إلى component picker بلا إخراج فني.
- **الحكم:** **مرجع تخطيط وQA عالي الأولوية؛ لا نسخ مباشر الآن.**

## 2. Remocn/remocn

- **الرابط:** https://github.com/Remocn/remocn
- **الرخصة:** MIT.
- **النشاط:** 920 commit عند الفحص، مع registry كبير، plugin، agents، docs، evals وtests.
- **البنية المهمة:** `registry/` للمصدر، `registry-artifacts/` للـ JSON الجاهز، `plugins/remocn/` للـ skills والـ agents، `evals/` و`test/`، و`src/remotion/`.
- **مخرجاته:** مكونات Remotion جاهزة: typography، transitions، backgrounds، shaders، camera/physics، captions، UI primitives، simulated product screens، templates كاملة.
- **طريقة الاستفادة:** إما `npx shadcn add @remocn/<name>` لنسخ المصدر إلى مشروع المستخدم، أو MCP للبحث/جلب docs/preview، أو قراءة `llms-components.txt` ثم صفحة component بصيغة Markdown.
- **قيمة agent:** ممتازة. الـ plugin يفصل بين:
  - `video-director`: يخطط storyboard ولا يكتب الكود.
  - `scene-reviewer`: يرندر stills ويبلغ عن مشاكل مرئية.
  - skill: يحدد ما يوضع على الشاشة وكيف تتسلسل beats.
- **قواعد الاختيار:** التصنيف حسب beat، `Use for`، `Avoid for`، vibe، tier، length، dependencies. هذا يعالج مشكلة اختيار المشهد أكثر من إضافة easing جديد.
- **التقسيم التقني:**
  - **Animation tier:** frame-driven، غالبًا `speed`, `delay`, `theme`, `accent`, `scale`.
  - **UI tier:** state-driven، لا يُفترض إعطاؤه `speed`؛ حالاته تُشتق من timeline.
- **مثال كود فعلي:** `registry/remocn-icons/icon-activity/index.tsx` يفصل draw progress عن action progress، يستخدم `Easing.inOut(Easing.quad)`، ويعلن `TIMINGS` مستقلة. ملف config يعلن controls وdimensions وduration.
- **QA:** storyboard approval قبل الكود؛ review عند entry/settled/end؛ فحص clipping، text size، contrast، empty frames، jumps، glow/gradient text/placeholder copy. توجد قواعد WebGL وCSS وfont وportal وmultiple Remotion versions.
- **ما ندمجه:**
  1. schema بحث داخلي للمكتبة يضاف إلى `research/catalog/`.
  2. workflow `brief → storyboard → approval → build → render review → handoff` إلى بروتوكول العميل الحالي.
  3. tier distinction في `planning/motion-roles.md` و`primitives/README.md`.
  4. `Use for` و`Avoid for` كحقول إلزامية لأي primitive جديد.
  5. scene reviewer checklist كطبقة فوق QA الآلي الحالي.
- **ما نرفضه:** تشغيل MCP خارجي كاعتماد runtime أساسي، واعتبار كل component fit تلقائيًا لمشهد المستخدم.
- **مخاطر:** Remocn يعمل داخل React/Remotion، بينما renderer الحالي Canvas/JS. الدمج الصحيح هو نقل metadata والقواعد أولًا، وليس تحويل المحرك فجأة.
- **الحكم:** **أعلى مصدر لتطوير عقلية agent وطبقة catalog/selection/QA.**

## 3. av/remotion-bits

- **الرابط:** https://github.com/av/remotion-bits
- **الرخصة:** MIT.
- **النشاط:** 149 commit عند الفحص.
- **البنية:** `src/`، `docs/src/bits/examples/`، `registry.json`، `scripts/remotion-bits-lookup.ts`، `scripts/remotion-bits-mcp.ts`، `skills/remotion-bits/SKILL.md` وtests.
- **المكتبة:** أصغر من Remocn لكنها منظمة كـ bits قابلة للبحث والجلب: `AnimatedText`, `TypeWriter`, `StaggeredMotion`, `GradientTransition`, `ParticleSystem`, `Scene3D`، وutilities للـ interpolation، color، geometry، random، particles.
- **النمط الفريد:** كل bit له metadata: category، tags، duration، dimensions، examples، sourceFile، registryDependencies، npmDependencies. الـ docs catalog والـ CLI والـ MCP تعتمد catalog مشتركًا وتختبر parity.
- **مثال فعلي:** `docs/src/bits/examples/animated-counter/BarChart.tsx` يحافظ على `useViewportRect`، يحسب layout بالـ `vmin/vw`، يستعمل `StaggeredMotion` للعناوين والصفوف، ويزاوج bar growth مع `AnimatedCounter`. هذا أقوى مرجع لبناء عنصر يحمل composition shape لا مجرد effect.
- **قواعد الاستخدام:** ابحث بالنتيجة البصرية، اجلب مثالًا قويًا، عدّل الأقرب، ولا تبنِ primitive يدويًا قبل فحص catalog. `Scene3D` للمشاهد presentation/camera-driven، و`StaggeredMotion` للتكرار.
- **QA/التشغيل:** CLI ومـCP وjsrepo، مع اختبارات lookup وcatalog parity وruntime source verification.
- **ما ندمجه:**
  - metadata schema لمرجع `library/catalog` في skill.
  - قاعدة `example-first` داخل flow/build.
  - dependency graph وsourcePath وduration كحقول validator.
  - viewport-relative sizing كقاعدة في عناصر Canvas المستقبلية.
- **ما نرفضه:** الاعتماد على CSS أو React-only components داخل renderer الحالي دون adapter؛ كما أن catalog الصغير لا يغطي art direction وحده.
- **الحكم:** **أفضل مرجع لبناء فهرس قابل للاستهلاك من AI مع أمثلة قابلة للنسخ المنضبط.**

## 4. GovinduSasanka/opus-motion-library

- **الرابط:** https://github.com/GovinduSasanka/opus-motion-library
- **الرخصة:** MIT للمستودع، مع `THIRD_PARTY_NOTICES.md` يعلن مصادر MIT وCC BY وNatural Earth public domain لبعض الأجزاء والمواد.
- **النشاط:** 49 commit عند الفحص، 617 عنصرًا في `catalog.json`.
- **المخرجات:** 617 motion parameterized، 97 transitions بحسب README، 33 recipes، formats landscape/square/portrait، وsample film طويل يربط العائلات في timeline واحد.
- **التصنيف الفعلي من catalog:** text 84، data 74، ui 65، fx 49، 3d 47، environment 47، shape 42، hud 35، image 34، game 29، music 23، product 18، character 17، document 16، map 11، mascot 11، camera 9، texture 4، transition 2. الأدوار: subject 397، accent 162، backdrop 85، type 84.
- **البنية:** `src/`، `catalog.json`، `props-schema.json`، `styles.json`، `transitions.json`، `recipes/`، `storyboards/`، `analysis/`، `docs/CHOOSING.md`، `docs/TECHNIQUES.md`، `docs/TRANSITIONS.md`، `docs/INTEGRATION.md`، `cli/` وMCP.
- **قيمة البحث:** عالية في scene vocabulary، وصف الغرض (`useFor`)، roles، props، formats، bestLength، loopability، pairings، وrecipes. عنصر مثل `ui-shape-morph` يصف continuity صريحة: شكل واحد يمر بحالات button → loader → check → ... دون cut، مع beatFrames وframeFill.
- **أمثلة فنية مهمة:** bar-race، cause-effect-chain، beat-montage، camera/3D shots، characters، maps، UI accumulation؛ هذه تعطي مفردات مشهدية أوسع من text/box/card.
- **ما ندمجه:** schema `catalog item`، الحقول `roles/useFor/formats/loopable/bestLength/weight/pairsWith`، وrecipe-driven composition كمرجع لتوسيع message map وscene candidates.
- **ما نرفضه:** دمج 617 عنصرًا أو اعتماد sample film كمعيار فني موحد؛ اتساع المكتبة قد ينتج “موسوعة effects” بلا hierarchy. كما يجب احترام third-party notices على مستوى الملف.
- **مخاطر:** بعض التقنيات ثقيلة (Three.js، accumulation render، motion blur، TTS/foley)، وبعض العناصر قد تكون تجريبية أو مرتبطة بنسخة Remotion حديثة.
- **الحكم:** **أغنى مصدر لبناء vocabulary وmetadata وrecipes؛ يقتبس منه schema لا الكود عشوائيًا.**

## 5. motion-canvas/motion-canvas

- **الرابط:** https://github.com/motion-canvas/motion-canvas
- **الرخصة:** MIT.
- **النشاط:** 955 commit عند الفحص.
- **البنية:** monorepo يحوي `packages/core`، `packages/2d`، `packages/player`، `packages/ui`، `packages/examples`، `packages/e2e`، `packages/template` و`packages/vite-plugin`.
- **مخرجاته:** TypeScript animation library تعتمد generators، مع editor preview وscene graph ومكونات 2D مثل Rect، Txt، Path، Camera، Code، Spline، Layout، SVG.
- **القيمة:** أقوى مصدر للمفاهيم البنيوية: hierarchy، parent-child transforms، generators، signals، scene graph، editor، curves وcode animation.
- **مثال فعلي:** أمثلة `packages/examples/src/*` تستخدم `makeProject` وتستورد scene modules، بينما `packages/2d/src/lib/components` يفصل عناصر المشهد عن core/editor. هذا يعزز فصل engine/primitives/scene في skill.
- **ما ندمجه:**
  - vocabulary للـ scene graph والملكية الأب/الابن.
  - continuity عند إعادة الوالد أو handoff.
  - فصل core timing عن visual nodes.
  - اختبار مكونات paths/curves/typography كقدرات مستقلة.
- **ما نرفضه:** استبدال renderer الحالي بالمحرك كاملًا الآن؛ editor وsignals/generators وReact-like hierarchy تختلف عن `render(frame)` الحالي.
- **الحكم:** **مرجع معماري عميق، وليس dependency فوريًا.**

## 6. motiondivision/motion

- **الرابط:** https://github.com/motiondivision/motion
- **الرخصة:** MIT.
- **النشاط:** 9,401 commit عند الفحص.
- **المخرجات:** animation library لـ JavaScript/React/Vue، springs، gestures، layout transitions، scroll-linked effects، timelines، و450+ examples. يوجد agent skill/MCP للوثائق، لكن بعض المحتوى المدفوع منفصل.
- **ما يفيد skill:** vocabulary للـ spring parameters، layout continuity، keyframes، timing functions، examples وAI documentation lookup.
- **ما لا يناسب مباشرة:** مكتبة web runtime موجهة wall-clock/browser interaction أكثر من frame-perfect video rendering. لذلك تُستعمل كمرجع منحنيات ومفاهيم، لا كمحرك export.
- **الحكم:** **مرجع منحنيات وتجارب وتوثيق؛ أولوية متوسطة للدمج، مع adapter فقط إن ظهرت حاجة benchmark.**

## 7. reactvideoeditor/remotion-templates

- **الرابط:** https://github.com/reactvideoeditor/remotion-templates
- **الرخصة:** MIT، وREADME يذكر أن attribution مقدر وليس إلزاميًا.
- **النشاط:** 5 commits عند الفحص؛ 81 ملف template.
- **المخرجات:** charts، text، content animation، backgrounds، cinematic moves، transitions، logo/branding، intros/outros، image/media.
- **الكود الفعلي:** templates self-contained وتستعمل `useCurrentFrame`, `interpolate`, `spring`, `useVideoConfig`. مثال `line-chart.tsx` يرسم SVG polyline وstrokeDashoffset ونقاطًا متأخرة. مثال `logo-stroke-draw.tsx` يفصل draw للـ outline عن fill ثم الاسم. مثال `morph-transition.tsx` ليس morph path حقيقيًا؛ هو scale+fade بين Scene A/B.
- **ما يفيد:** baseline primitives، أسماء patterns، test fixtures، ومعرفة الفرق بين effect اسمه morph وبين morph دلالي فعلي.
- **ما نرفضه:** كثير من القوالب تستخدم hardcoded pixels، نصًا عامًا، gradients وCSS keyframes، و`ParallaxPan` يستعمل wall-clock CSS animation؛ لا يصلح مباشرة لمحرك deterministic frame renderer.
- **الحكم:** **مرجع أمثلة منخفضة المخاطر وtest fixtures؛ ليس benchmark جودة فنية.**

## 8. DavidHDev/react-bits

- **الرابط:** https://github.com/DavidHDev/react-bits
- **الرخصة:** MIT + Commons Clause، مع third-party notices لبعض Texture Lab/Shape Magic.
- **المخرجات:** 220+ animated React components/backgrounds، categories للنص، animations، components، micro، backgrounds، live demos، وtools للتصدير.
- **قيمة البحث:** مفيد لعناصر UI والـ backgrounds والـ shaders وcomponent discovery، وله `skills/react-bits/` وMCP/shadcn registry.
- **حدود الدمج:** موجه web interaction؛ جزء من المؤثرات يستخدم DOM/CSS/WebGL وتراخيص مركبة. لا ننسخ إلى skill قبل مراجعة file-level notices وCommons Clause.
- **الحكم:** **مصدر inspiration وUI vocabulary؛ ليس مسار دمج أولي لمحرك الفيديو.**

## 9. magicuidesign/magicui

- **الرابط:** https://github.com/magicuidesign/magicui
- **الرخصة:** MIT.
- **البنية:** monorepo، registry، `skills/magic-ui/`، agents وMCP و`llms.txt`.
- **قيمة البحث:** يثبت pattern مفيد: component registry + installable skill + component-selection heuristics + integration checks.
- **حدود الدمج:** مكتبة UI للمنتجات وليست motion-video library؛ نستفيد من طريقة catalog والـ agent integration لا من نقل المكونات إلى فيديو.
- **الحكم:** **مرجع بنية catalog/skill ثانوي.**

## 10. remotion-dev/skills

- **الرابط:** https://github.com/remotion-dev/skills
- **الرخصة:** لم يعتمد الحكم هنا على README فقط؛ يجب فحص ملف الترخيص قبل النسخ. المستودع الرسمي يحوي skills مثل `remotion-best-practices`, `remotion-markup`, `remotion-render`, `remotion-elements`, `remotion-captions`, و`remotion-interactivity`.
- **القيمة:** المرجع الرسمي لكيفية كتابة Remotion صحيحة، لا لاختيار art direction. يفصل API correctness عن component selection، ويشير إلى أن عناصر الفيديو يمكن أن تكون طبقة مستقلة.
- **ما ندمجه:** فصل “كيف يُكتب الكود” عن “ما الذي يظهر على الشاشة”، وإضافة ذلك إلى `skill/flow/4-build.md` و`research/source-studies.md`.
- **ما نرفضه:** اعتبار official best practices حلًا لمشكلة اختيار المشاهد أو جودة التصميم؛ هي تكمل طبقة art direction ولا تستبدلها.
- **الحكم:** **مرجع تكامل رسمي، لا مصدر مشاهد بحد ذاته.**

## خلاصة المرحلة

المصادر لا تتنافس على وظيفة واحدة:

1. **اختيار وتخطيط وQA للـ AI:** Remocn/remocn.
2. **فهرس bits قابل للبحث والجلب:** remotion-bits.
3. **قاموس مشاهد وmetadata وrecipes:** Opus Motion Library.
4. **scene graph والـ hierarchy:** Motion Canvas.
5. **أساسيات Remotion وقوالب اختبار:** official skills + remotion-templates.
6. **منحنيات وتجارب web:** Motion.
7. **UI/background inspiration:** React Bits وMagic UI.
8. **معرض تجارب ودروس إنتاج:** remocn-collections.

القرار الحالي: **لا يتم نسخ runtime أو مكونات خارجية.** يتم أولًا بناء catalog داخلي للمعرفة، ثم اختبار capability محددة ضد benchmark الفيديوهين، وبعدها فقط يُكتب adapter أو primitive مستلهم بوضوح مع سجل ترخيص ومصدر.

## 11. veltman/flubber

- **الرابط:** https://github.com/veltman/flubber
- **الرخصة:** MIT.
- **الطبقة:** geometry utility للمورف، وليس محرك timeline أو scene composer.
- **الطريقة:** يحول SVG paths أو rings إلى interpolator دالة في `t` من 0 إلى 1. يدعم `interpolate`، `toCircle`، `toRect`، `separate`، `combine` و`interpolateAll`.
- **دليل فعلي:** README يربط demos للـ SVG، GeoJSON، circle/rectangle، one-to-many وmany-to-many. الكود مبني على sampling/triangulation تقريبية؛ الخيار `maxSegmentLength` يوازن النعومة والأداء.
- **القيمة:** أفضل مرجع لفكرة أن morph ليس `scale + fade`؛ يجب تحويل الشكلين إلى تمثيل قابل للمقارنة ثم interpolate.
- **القيود:** المسار متعدد الثقوب أو متعدد الأشكال قد يفقد أجزاء؛ المطابقة best-guess وليست semantic correspondence. لا يوجد مفهوم identity أو handoff أو focus.
- **ما ندمجه:** vocabulary للمورف، فصل geometry adapter عن motion role، واختبار silhouette continuity.
- **ما نرفضه:** استخدامه مباشرة دون اختبار winding/holes/phase، أو اعتباره علاجًا لاختيار الشكلين.
- **الحكم:** **مرجع P1 قوي لـ path morph، مع adapter مستقل لاحقًا.**

## 12. rveciana/svg-path-properties

- **الرابط:** https://github.com/rveciana/svg-path-properties
- **الرخصة:** MIT، مع credits لمصادر حساب Bézier وarc/path parsing.
- **الطبقة:** geometry measurement utility بلا dependencies.
- **الطريقة:** `getTotalLength()`، `getPointAtLength()`، `getTangentAtLength()`، `getPropertiesAtLength()`، و`getParts()` لمسارات SVG في Canvas/Node.
- **القيمة:** أساس deterministic لـ stroke draw، moving marker، path-follow، وقياس تطبيع المسارات قبل morph. أفضل من تقدير perimeter يدوي كما تفعل بعض القوالب.
- **مخاطر:** credits والمصادر المقتبسة يجب الاحتفاظ بها عند نقل كود؛ المسار وحده لا يحل ترتيب semantics أو shape identity.
- **الحكم:** **مرشح P1 صغير وعالي الفائدة لمحرك Canvas، لكن لا يُضاف قبل test benchmark.**

## 13. pmndrs/react-spring

- **الرابط:** https://github.com/pmndrs/react-spring
- **الرخصة:** MIT.
- **الطبقة:** runtime spring لـ React وReact Three Fiber.
- **الكود/النموذج:** declarative `useSpring` مع `from/to` وanimated values؛ يدعم springs وdurations/easings.
- **ما يفيد:** فهم parameterization للـ spring ونقطة الفصل بين target state وphysical response.
- **ما لا يناسب:** hooks وwall-clock animation ليست frame function صريحة لمحركنا؛ إدخالها يهدد deterministic seeking.
- **الحكم:** **مرجع conceptual؛ لا dependency.** نستخدم نتائجها لمقارنة curve فقط إذا احتاج benchmark.

## 14. LottieFiles/dotlottie-web

- **الرابط:** https://github.com/LottieFiles/dotlottie-web
- **الرخصة:** MIT.
- **الطبقة:** Rust/WASM vector runtime، Lottie/dotLottie player، Canvas/WebGL/WebGPU، React/Vue/Svelte/Solid/Web Component.
- **القيمة:** state machines، themes، slots، markers، segments، frame interpolation، OffscreenCanvas، وفصل runtime عن ملف animation. يوضح كيف تُحمل حالات كثيرة داخل asset واحد.
- **ما ندمجه:** vocabulary للـ state graph، theme slots، marker-based review، والتمييز بين asset runtime وscene direction.
- **ما نرفضه:** إدخاله في Canvas الحالي أو اعتبار `.lottie` بديلًا عن authored scene؛ يحتاج format/runtime مختلفًا ويفقد بعض قرارات composition القابلة للفحص لدينا.
- **الحكم:** **مرجع P1 للـ stateful vector assets، وليس pipeline أساسيًا الآن.**

## 15. airbnb/lottie-web

- **الرابط:** https://github.com/airbnb/lottie-web
- **الرخصة:** MIT.
- **الطبقة:** runtime لرندر JSON صادر من After Effects عبر SVG/Canvas/HTML.
- **ما يفيد:** model واضح للـ composition frame، segments، `goToAndStop(value, isFrame)`، markers، text layer updates، وفصل asset authored عن player.
- **ما يثبت حدوده:** اللاعب ممتاز لتشغيل asset مصمم مسبقًا، لكنه لا يقرر المشهد ولا يضمن انسجام assets متعددة. `requestAnimationFrame` وsubframe behavior يحتاجان adapter إذا كان المطلوب seek حتمي.
- **الحكم:** **مرجع interoperability وasset import؛ ليس بديلًا عن planning أو renderer.**

## نتيجة الفجوة الثانية

المورف والمسارات يحتاجان طبقة هندسية صغيرة، لا محركًا جديدًا. أفضل ترتيب مستقبلي هو: `svg-path-properties` للقياس، ثم normalized path representation، ثم morph adapter مستلهم من flubber مع اختبارات holes/winding/phase، ثم motion role يحدد هل المورف semantic handoff أم مجرد effect. أما spring runtimes وLottie/dotLottie فتبقى مراجع مفاهيمية حتى يثبت benchmark أن Canvas الحالي لا يكفي.
