import { formatHex, formatHex8, hsl, hwb, lab, oklch, parse, rgb } from 'culori'

const clamp = (value = 0) => Math.min(1, Math.max(0, value))
const round = (value = 0) => Number(value.toFixed(4))
const percent = (value: number) => round(value * 100) + '%'

export function convert(input: string) {
  const parsed = parse(input.trim())
  if (!parsed) return
  const original = rgb(parsed)
  const channels = [original.r, original.g, original.b]
  if (!channels.every(Number.isFinite)) return
  const alpha = clamp(original.alpha ?? 1)
  const color = {
    mode: 'rgb' as const,
    r: clamp(original.r), g: clamp(original.g), b: clamp(original.b), alpha,
  }
  const hex = formatHex(color)
  const rgbValues = [color.r, color.g, color.b].map(v => round(v * 255))
  const hs = hsl(color)
  const hw = hwb(color)
  const ok = oklch(color)
  const l = lab(color)
  const suffix = alpha === 1 ? '' : ' / ' + round(alpha)
  const rgbText = (alpha: number) => alpha === 1
    ? `rgb(${rgbValues.join(', ')})`
    : `rgba(${rgbValues.join(', ')}, ${round(alpha)})`

  return {
    hex,
    alpha,
    rgbText,
    clipped: channels.some(v => v < -0.000001 || v > 1.000001),
    values: {
      HEX: (alpha === 1 ? hex : formatHex8(color)).toUpperCase(),
      RGB: rgbText(alpha),
      HSL: `hsl(${round(hs.h)} ${percent(hs.s)} ${percent(hs.l)}${suffix})`,
      HWB: `hwb(${round(hw.h)} ${percent(hw.w)} ${percent(hw.b)}${suffix})`,
      OKLCH: `oklch(${percent(ok.l)} ${round(ok.c)} ${round(ok.h)}${suffix})`,
      Lab: `lab(${percent(l.l / 100)} ${round(l.a)} ${round(l.b)}${suffix})`,
    },
  }
}
