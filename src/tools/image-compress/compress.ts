export async function compress(img: HTMLImageElement, format: string, quality: number, maxEdge: number | null) {
  const { naturalWidth: w, naturalHeight: h } = img
  const scale = maxEdge ? Math.min(1, maxEdge / Math.max(w, h)) : 1
  const canvas = document.createElement('canvas')
  const width = canvas.width = Math.max(1, Math.round(w * scale))
  const height = canvas.height = Math.max(1, Math.round(h * scale))
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('无法创建画布，请减小最长边后重试')
  if (format === 'image/jpeg') {
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, width, height)
  }
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, width, height)
  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, format, quality / 100))
  if (!blob) throw new Error('图片编码失败，请减小最长边后重试')
  if (blob.type !== format) throw new Error('浏览器不支持该输出格式，请更换格式')
  return { blob, width, height }
}
