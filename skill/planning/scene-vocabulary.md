# Scene vocabulary and component selection

## الأدوار

كل مشهد يملك `subject` واحدًا في نافذة الانتباه. يمكن إضافة `accent` أو `backdrop` أو `type`، لكن لا يُسمح بتحويلها كلها إلى subjects متنافسة. العنصر الجاهز لا يحدد الدور وحده؛ الخطة هي التي تعيّنه.

## اختيار العنصر

1. اكتب الرسالة والفعل المرئي.
2. حدد layer: primitive أو component أو scene أو template.
3. ابحث عن مثال يحمل composition shape قريبًا.
4. افحص `use_for` و`avoid_for` وown duration وrequired inputs.
5. سجل ما يرثه العنصر من beat السابق وما يسلمه للـ beat التالي.
6. أضف hold لوقت القراءة؛ لا تعتبر own duration مدة المشهد كاملة.
7. راجع still ثابتًا قبل اعتماد الحركة.

## رفض الاختيار

ارفض العنصر إذا كان decoration لا يثبت فكرة، أو يملك أكثر من مركز انتباه، أو يفقد الهوية عند تغيير اللون، أو يحتاج runtime غير متوافق، أو لا يملك رخصة واضحة، أو ينجح فقط في preview ولا يملك طريقة deterministic للـ frame review.

## قالب مرشح

```yaml
candidate: cause-effect-chain
layer: scene
role: subject
message: "الطلب ينتقل من العميل إلى الخادم ثم يعود بنتيجة"
use_for: [process explanation, data flow]
avoid_for: [logo reveal, ambient background]
own_length: 90
hold: 30
carries_to_next: [last_node_position, accent_color, direction]
source_evidence: rendered-example
license: MIT
```

## مبدأ الجودة

المكتبة تقلل تكلفة التنفيذ، لكنها لا تختار القصة ولا التكوين. إذا كان المشهد غير مقنع كصورة ثابتة، لا تسمح للمكتبة بإنقاذه بمؤثرات إضافية.
