# Capability matrix — ما الذي نأخذه من كل مصدر؟

| القدرة | المصدر الأقوى | ما نأخذه | طريقة وضعها في skill | أولوية | قرار الكود الآن |
|---|---|---|---|---:|---|
| اختيار beat والمشهد | Remocn/remocn | archetypes، `Use for`، `Avoid for`، storyboard قبل الكود | `planning/scene-candidates.md` + client gates | P0 | metadata فقط |
| فهرسة عناصر AI | remotion-bits | catalog مشترك، tags، examples، sourcePath، dependency graph | `research/catalog-schema.md` + library index | P0 | لا runtime |
| vocabulary للمشاهد | Opus Motion Library | roles، categories، `useFor`، bestLength، formats، recipes | `planning/scene-vocabulary.md` | P0 | لا نسخ 617 عنصرًا |
| مراجعة بصرية | Remocn/remocn + collections lessons | entry/settled/end، stills، clipping، contrast، jumps، empty frames | توسيع `validators/` وQA docs | P0 | قواعد ومؤشرات |
| استمرارية object | Motion Canvas + Opus UI shape morph | hierarchy، parent-child، morph state table، inherited properties | `planning/continuity.md` | P0 | adapter لاحقًا |
| timeline والـ overlap | GSAP + Remocn storyboard + Motion Canvas | anchors، explicit overlap، sequence floor، hold | `planning/timeline.md` | P0 | موجود جزئيًا؛ تحديث docs |
| text motion | Remocn lessons + remotion-bits | فصل travel عن opacity/blur، stagger semantics، text jitter QA | `craft/typography.md` + validator | P0 | helper صغير فقط بعد benchmark |
| springs | Remotion + Motion + Material 3 | mass/damping/stiffness/velocity، role-based spring | `craft/motion-curves.md` | P1 | لا مكتبة خارجية |
| path draw/morph | Remocn + remotion-templates + Motion Canvas curves | stroke reveal، normalized paths، phase alignment | `primitives/path-motion.md` | P1 | دراسة إضافية قبل التنفيذ |
| charts/data | remotion-bits + remotion-templates + Opus | chart composition، labels accumulate، staged reveal | `library/data-viz.md` | P1 | fixtures لاحقًا |
| particles | remotion-bits + Remotion noise | seeded deterministic behaviors، gravity/drag/wiggle | `primitives/particles.md` | P1 | لا random غير seeded |
| camera/3D | remotion-bits Scene3D + Opus + Motion Canvas | camera target، steps، depth roles، render constraints | `craft/camera.md` | P1 | لا Three dependency |
| WebGL/shaders | Remocn + React Bits | shader families، `--gl=angle`، black-frame hazards | `research/rendering-risks.md` | P1 | لا دمج قبل test |
| UI product screens | Remocn + React Bits + Magic UI | real product surface، state-driven UI، no invented dashboard | `library/ui-scenes.md` | P1 | metadata/reference |
| transitions | Remocn + GSAP + Opus | semantic transition selection، handoff property، overlap budget | `craft/transitions.md` | P0 | existing primitives review |
| fonts/layout | Remocn lessons | font preloading، viewport units، safe areas، no layout animation for type | `validators/text-layout.md` | P0 | QA rules |
| deterministic rendering | Remotion official + collections | frame function، no wall-clock CSS, no Math.random, exact stills | `ARCHITECTURE.md` + QA | P0 | current renderer stays |
| client workflow | Remocn video-director/reviewer | storyboard approval، implementation after direction approval، feedback stages | `flow/0-client-protocol.md` | P0 | current file update later |

## ترتيب الاعتماد

### P0 — يجب أن يسبق أي component expansion

- catalog schema وsource ledger.
- scene candidates وuse/avoid rules.
- storyboard/attention/continuity integration.
- still-based visual review.
- typography jitter and deterministic render checks.

### P1 — يختبر بعد ذلك على benchmark

- path normalization and morph adapter.
- data-viz recipes.
- seeded particle behaviors.
- camera/depth contract.
- shader risk checks.

### P2 — مؤجل

- replacing Canvas renderer.
- importing full React/Remotion runtime.
- adopting MCP as runtime dependency.
- bulk copying external libraries.

## معيار قبول أي مصدر جديد

لا يُعتمد المصدر إلا إذا أجاب dossier الخاص به عن:

1. ما الذي يخرجه فعليًا؟
2. أين مثال كود قابل للتشغيل أو preview فعلي؟
3. هل timing frame-deterministic؟
4. ما طبقة التجريد: primitive، scene، template، runtime، أو agent workflow؟
5. ما الرخصة على مستوى المستودع والملف والمصدر الثالث؟
6. ما `Use for` وما `Avoid for`؟
7. كيف نقيس فائدته ضد benchmark؟
8. هل يمكن نقله إلى Canvas الحالي دون ادعاء أن النتيجة الفنية مضمونة؟
