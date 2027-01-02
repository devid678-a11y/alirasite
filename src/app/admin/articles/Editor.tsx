"use client";
import { useRef, useState } from "react";
export default function Editor({ initial }: { initial: string }) {
  const [value, setValue] = useState(initial);
  const ref = useRef<HTMLTextAreaElement>(null);
  function insert(before: string, after = "", fallback = "текст") {
    const el = ref.current; if (!el) return;
    const start = el.selectionStart, end = el.selectionEnd;
    const selection = value.slice(start, end) || fallback;
    setValue(value.slice(0, start) + before + selection + after + value.slice(end));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(start + before.length, start + before.length + selection.length); });
  }
  return <div><div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:8}}>
    <button type="button" onClick={() => insert("## ", "", "Заголовок")} >Заголовок</button>
    <button type="button" onClick={() => insert("**", "**")}>Жирный</button>
    <button type="button" onClick={() => insert("- ", "", "Пункт списка")}>Список</button>
    <button type="button" onClick={() => insert("[", "](https://example.ru)", "Название ссылки")}>Ссылка</button>
  </div><textarea ref={ref} name="body" aria-label="Текст статьи" required rows={20} value={value} onChange={event => setValue(event.target.value)} placeholder={'## Заголовок\n\nТекст абзаца\n\n- Пункт списка'}/></div>;
}
