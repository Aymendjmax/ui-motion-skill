# Source and catalog validation contracts

هذه الفحوص تمنع أن يتحول catalog إلى نسخ عشوائي أو ادعاء جودة غير مثبت.

## Source completeness

- repository وURL موجودان.
- path أو package entry محدد.
- license محسومة على مستوى المستودع والملف عند النسخ.
- third-party notices مفحوصة.
- layer وcategory وroles موجودة.
- `use_for` و`avoid_for` موجودان.

## Motion completeness

- own duration منفصلة عن hold.
- fps basis واضح.
- timing model معروف: frame-function، spring، state-driven، generator، أو wall-clock.
- wall-clock يرفض في renderer الحالي.
- inherited property موجودة عند handoff أو يسجل العنصر كـ cut.

## Evidence levels

`rendered-example` أقوى من `live-preview`، و`live-preview` أقوى من `code-example`، و`code-example` أقوى من README-only. لا توصف نتيجة بأنها premium اعتمادًا على README أو gallery وحدهما.

## Runtime compatibility

ارفض الدمج المباشر عندما يعتمد المصدر على React context، DOM layout animation، requestAnimationFrame، WebGL initialization غير مضبوط، أو random غير seeded. في هذه الحالات أنشئ adapter منفصلًا بعد benchmark فقط.

## Human review remains required

الـ validator لا يحكم على art direction أو جمال الصورة أو وضوح العين. يجب رندر stills عند entry/settled/end، ومراجعة contact sheet والحدود بين beats.
