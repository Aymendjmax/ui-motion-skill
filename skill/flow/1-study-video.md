# دراسة فيديو المستخدم
الهدف: أن تعرف ما يحدث في كل ثانية: كلام، مشاهد، حركة، وأين تُضاف الغرافيكس.

1. نظرة عامة: `python scripts/sheet.py in.mp4 --step 1 --out project/ref/overview.png`
2. تعمّق حيث يلزم: `--start 4 --end 6 --step 0.1` أو `--frames 36`، ولمنطقة: `--crop x,y,w,h`.
3. الحركة: `python scripts/motion.py in.mp4 --start 4 --end 6 [--crop x,y,w,h] --out project/ref/m4` يعطي منحنى التغيّر، لحظات القطع والسكون، وصورة أثر الحركة.
4. الكلام: `python scripts/transcribe.py in.mp4 --out project/words.json`. إن تعذر (لا مفتاح أو لا شبكة) أعطه `web/transcribe.html` ليفتحه ويرفع فيديوه ثم يرسل لك `words.json`.
5. افتح الصور وانظر إليها فعلًا، ثم املأ `templates/understanding.md`.

حدد: المتحدث وموضع وجهه (مناطق ممنوع تغطيتها)، المساحات الفارغة، الجمل التي تستحق غرافيكس، الأخطاء (صمت، تكرار)، وجودة الصورة.
