---
name: ui-motion-video
description: Build programmatic UI-motion videos (ads, shorts, product promos) on HTML canvas that look hand-crafted. Use when the user asks for an ad, short, promo, explainer or animated UI video made with code.
---
# UI Motion Video

الفيديو دالة: `render(frame) → صورة`. كل شيء يُحسب من رقم الإطار، بلا حالة متراكمة، فيمكن القفز لأي إطار وتصديره.

## قبل أي شيء
**اقرأ كل ملفات `00-editor-mindset/`. ممنوع كتابة كود قبل اجتياز البوابات 1–3 في `6-gates.md`.**

## خط العمل
افهم الطلب (`01-workflow/`) ← معالجة وهوكات ← جدول لقطات ← إطارات نمط ← أنيماتيك بالصوت ← تحريك (`02`–`07`) ← نقد وفحص (`08-quality/`).

## الفهرس
| المجلد | المحتوى | الكود |
|---|---|---|
| 00-editor-mindset | عقلية الممنتج والبوابات | — |
| 02-motion | منحنيات الحركة والسرعة، تمويه الحركة | examples/curves.js, blur.js |
| 03-transitions | الأشكال المتقطعة وباقي الانتقالات | examples/transitions.js |
| 04-scenes | بناء المشاهد، الطبقات، الخلفيات | examples/depth.js |
| 05-elements | العناصر والتحوّل | examples/morph.js |
| 06-camera | حركة الكاميرا | examples/camera.js |
| 07-text | الخط، دخول وخروج النص | examples/text.js |
| library | 216 دليل مرجعي مصنفة حسب النوع: [الجدول](library/README.md) | — |

## قاعدة أساسية
الأمثلة **فلسفة لا قالب**. الألوان والعناصر والخط والمشاهد تُشتق من هوية كل مشروع. الاستثناء النسبي: أنماط أنيميشن النص، فهي تُعاد كما هي غالبًا. لا تكرر تسلسل المشاهد نفسه بين فيديوين.
