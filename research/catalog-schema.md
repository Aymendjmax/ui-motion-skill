# Internal catalog schema — مسودة بحثية

الغرض ليس جمع أسماء عناصر، بل إعطاء الـ AI بيانات تكفي لاتخاذ قرار: هل هذا العنصر يخدم الرسالة، كم يحتاج، ما الذي يرثه، وكيف يراجع؟

```yaml
id: example-scene
source:
  repository: Remocn/remocn
  url: https://github.com/Remocn/remocn
  path: registry/remocn-icons/icon-activity/index.tsx
  license: MIT
  third_party: []
layer: primitive | component | scene | template | engine | workflow
category: text | data | ui | transition | camera | shape | fx | character | backdrop
roles: [subject, accent]
use_for:
  - one semantic action
avoid_for:
  - generic decoration
visual_contract:
  primary_focus: one object or phrase
  entry: draw + action
  settle: explicit frame window
  exit: inherited property or hold
motion:
  duration_frames: 45
  fps_basis: 30
  timing_model: frame-function | spring | state-driven | generator
  curve_roles:
    travel: ease-out
    settle: spring
  overlap_allowed: true
continuity:
  carries: [position, scale, color]
  morphable: false
composition:
  formats: [landscape]
  safe_area: true
  background: solid | transparent | shader
  density: low | medium | high
inputs:
  text: true
  image: false
  data: false
  colors: [accent]
quality:
  preview_url: optional
  known_risks: [text-jitter]
  qa_checks: [entry, settled, end, contrast]
  evidence: screenshot | video | rendered-example | code-only
agent_guidance:
  search_terms: [activity icon, draw on, pulse]
  choose_when: ...
  reject_when: ...
```

## قواعد schema

- `license` لا تكون `unknown` عند الانتقال من research إلى code.
- `evidence: code-only` لا يكفي لادعاء جودة إخراج.
- `layer` يمنع خلط engine مع component أو template.
- `roles` تربط المكتبة بـ `motion-roles.md`؛ لا يسمح للـ AI بملء الشاشة بعناصر كل أدوارها subject.
- `duration_frames` يميز طول الحركة الذاتي عن hold.
- `continuity.carries` إلزامية لأي transition أو morph.
- `avoid_for` إلزامية للمصادر التي تقدم catalog كبيرًا.
- `qa_checks` تربط المصدر بفحوص فعلية، لا بوصف تسويقي.

## تحويلات المصادر

- Remocn component config → `inputs`, `duration_frames`, `composition`, `motion`.
- Remotion Bits metadata → `category`, `tags`, `examples`, `registryDependencies`, `sourcePath`.
- Opus `catalog.json` → `roles`, `useFor`, `formats`, `bestLength`, `loopable`, `weight`, `pairsWith`, `props`.
- Motion Canvas node → `layer: engine/component`, `continuity`, `hierarchy`، وليس scene جاهزًا تلقائيًا.
- Template repo → `layer: template` مع تحذير `hardcoded` و`wall-clock` عند وجودهما.
