# License and provenance register — المرحلة الأولى

| المصدر | رخصة المستودع | حالة file-level | ملاحظات |
|---|---|---|---|
| Remocn/remocn-collections | غير محسومة من القراءة الحالية | غير محسومة | بحث فقط؛ لا نسخ |
| Remocn/remocn | MIT | تحتاج مراجعة عند نسخ ملف محدد | third-party/dependencies قد تفرض شروطًا إضافية |
| av/remotion-bits | MIT | تبدو MIT؛ تحقق عند النسخ | package وdocs وregistry ضمن المستودع |
| motion-canvas/motion-canvas | MIT | MIT | احتفظ بإشعار copyright إذا نُقل كود |
| GovinduSasanka/opus-motion-library | MIT | mixed حسب `THIRD_PARTY_NOTICES.md` | بعض المواد CC BY/public domain ومصادر MIT |
| reactvideoeditor/remotion-templates | MIT | README يذكر attribution مستحسن | قوالب مستقلة لكنها ليست معيار جودة |
| motiondivision/motion | MIT | MIT | runtime web؛ لا يساوي deterministic video engine |
| DavidHDev/react-bits | MIT + Commons Clause | mixed | third-party notices؛ لا تفترض permissive use لكل asset |
| magicuidesign/magicui | MIT | تحقق عند الملف | UI-oriented |
| remotion-dev/skills | لم يُحسم من README وحده | يجب التحقق | مصدر رسمي للممارسات وليس code library للمشاهد |

## قواعد التعامل

1. لا نسخ كود إلى `/home/ubuntu/ui-motion-skill-upgraded/` حتى يكون `license` و`path` و`notice` معروفين.
2. لا يكفي أن يكون المستودع MIT إذا كان الملف يذكر اقتباسًا من مصدر ثالث.
3. docs/prompts/lessons قد تحمل حقوقًا مختلفة عن الكود؛ نعيد صياغة المعرفة ولا ننسخ نصوصًا طويلة.
4. عند كتابة adapter مستوحى من فكرة، نسجل المصدر ونكتب implementation مستقلًا deterministic.
5. عند الشك، يبقى المصدر في `research/` كمرجع، ولا يدخل `primitives/`.
