# Path motion and semantic morph

## فرّق بين ثلاثة أشياء

- **Stroke draw:** كشف مسار واحد على امتداد طوله.
- **Path follow:** تحريك عنصر على نقطة وتماس مسار.
- **Semantic morph:** تغيير شكل لهوية جديدة مع الحفاظ على continuity.

لا تسمِّ scale+fade بين شكلين morphًا حقيقيًا. المورف الدلالي يحتاج تمثيلًا مشتركًا، تطبيعًا للحجم والاتجاه، معالجة winding والـ holes، ومحاذاة نقطة البداية أو phase.

## مصدران مرجعيان

`svg-path-properties` مرجع لقياس طول المسار، النقطة عند طول معين، tangent، وتقسيم الأجزاء في Canvas/Node. `flubber` مرجع لخوارزمية best-guess بين rings/paths، ولحالات one-to-many وmany-to-one. كلاهما MIT، لكن أي adapter يجب أن يحتفظ بملحوظات المصدر والـ credits المطلوبة.

## عقدة morph

```yaml
role: transformation
from: object-a
into: object-b
identity:
  preserve: [center, visual_weight, accent]
  change: [shape, semantic_label]
geometry:
  normalized: true
  holes: checked
  winding: normalized
  phase: aligned
motion:
  travel_frames: 24
  content_crossfade: 8
handoff:
  incoming_focus: 30
  inherited: [center, color]
```

## قواعد التنفيذ

استعمل `clamp`، واجعل interpolation تابعًا للإطار، لا لساعة المتصفح. لا تبدأ action داخل الشكل الجديد قبل أن يستقر silhouette، ولا تترك الشكل القديم يختفي قبل أن يكون الجديد قابلًا للقراءة. اختبر frame البداية، منتصف التحول، frame الاستقرار، وframe handoff.

## رفض المورف

إذا لم يكن الشكلان مرتبطين دلاليًا، استخدم انتقالًا صريحًا أو cut. لا تستخدم morph لإخفاء ضعف اختيار المشهد.
