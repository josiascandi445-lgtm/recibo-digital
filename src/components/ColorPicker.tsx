import { useEffect, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { hexToHsv, hsvToHex, isHex, normalizeHex, type HSV } from '../lib/color';

const clamp = (n: number) => Math.max(0, Math.min(1, n));
const PRESETS = ['#0a6cf0', '#111111', '#15396b', '#05a76f', '#557a58', '#e4586e', '#e8744f', '#d81f26', '#6236d9', '#f4cc4f'];

export function ColorPicker({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  const [hsv, setHsv] = useState<HSV>(() => hexToHsv(value));
  const [text, setText] = useState(value);

  // Sincroniza quando a cor muda por fora, sem perder a tonalidade em cinzentos.
  useEffect(() => {
    setHsv((h) => (hsvToHex(h) === value ? h : hexToHsv(value)));
    setText((t) => (isHex(t) && normalizeHex(t) === value ? t : value));
  }, [value]);

  const apply = (next: HSV) => { setHsv(next); const hex = hsvToHex(next); setText(hex); onChange(hex); };

  const drag = (fn: (x: number, y: number) => void) => ({
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => { e.currentTarget.setPointerCapture(e.pointerId); move(e, fn); },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e, fn); },
  });
  const move = (e: PointerEvent<HTMLDivElement>, fn: (x: number, y: number) => void) => {
    const b = e.currentTarget.getBoundingClientRect();
    fn(clamp((e.clientX - b.left) / b.width), clamp((e.clientY - b.top) / b.height));
  };
  const arrows = (fn: (dx: number, dy: number) => void) => (e: KeyboardEvent) => {
    const d: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    if (d[e.key]) { e.preventDefault(); fn(...d[e.key]); }
  };

  return (
    <div className="picker">
      <div className="sv" role="slider" tabIndex={0} aria-label="Saturação e brilho" aria-valuenow={Math.round(hsv.s * 100)}
        aria-valuetext={`Saturação ${Math.round(hsv.s * 100)}%, brilho ${Math.round(hsv.v * 100)}%`}
        style={{ backgroundColor: `hsl(${hsv.h} 100% 50%)` }}
        {...drag((x, y) => apply({ ...hsv, s: x, v: 1 - y }))}
        onKeyDown={arrows((dx, dy) => apply({ ...hsv, s: clamp(hsv.s + dx * 0.02), v: clamp(hsv.v + dy * 0.02) }))}>
        <span className="knob" style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: value }} />
      </div>
      <div className="hue" role="slider" tabIndex={0} aria-label="Tonalidade" aria-valuemin={0} aria-valuemax={360} aria-valuenow={Math.round(hsv.h)}
        {...drag((x) => apply({ ...hsv, h: x * 359.9 }))}
        onKeyDown={arrows((dx, dy) => apply({ ...hsv, h: (hsv.h + (dx + dy) * 4 + 360) % 360 }))}>
        <span className="knob" style={{ left: `${(hsv.h / 360) * 100}%`, top: '50%', background: `hsl(${hsv.h} 100% 50%)` }} />
      </div>
      <div className="hexrow">
        <span className="swatch" style={{ background: value }} aria-label="Cor escolhida" />
        <label>HEX
          <input value={text} maxLength={7} spellCheck={false} autoCapitalize="off"
            onChange={(e) => { setText(e.target.value); if (/^#?[0-9a-f]{6}$/i.test(e.target.value)) onChange(normalizeHex(e.target.value)); }}
            onBlur={() => { if (isHex(text)) onChange(normalizeHex(text)); else setText(value); }} />
        </label>
      </div>
      <div className="presets">
        {PRESETS.map((c) => <button type="button" key={c} style={{ background: c }} aria-label={`Cor ${c}`} onClick={() => onChange(c)} />)}
      </div>
    </div>
  );
}
