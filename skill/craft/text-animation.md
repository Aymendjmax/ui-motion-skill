# Text in and out (reusable patterns)
| Pattern | Recipe | Function |
|---|---|---|
| Focus pull | alpha p^0.85, blur max→0, rises from below | `focusWord` |
| Zoom landing | 2.4× to 1× with expoOut in ~4f, blurred | `zoomWord` |
| Word by word | each word on its timestamp, line re-centers | `wordLine` |
| Typed | letter by letter, fading and rising 5px (Latin only) | `typed` |
| Vertical roller | phrase holds, last word rolls, quintOut ~9f | `roller` |
| Exit | blur, scale 1.07, rise 4px, faster than entrance | `focusWord` with `out` |

No more than 2-3 patterns in a short video.
