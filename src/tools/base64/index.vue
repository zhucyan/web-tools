<script setup lang="ts">
import { ArrowLeft, ArrowRight } from '@lucide/vue'
import TextTool from '../../components/TextTool.vue'

function encode(text: string) {
  const bytes = new TextEncoder().encode(text)
  // 分块转换，避免长文本超过函数参数数量限制。
  const chunkSize = 16384
  let binary = ''
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize))
  }
  return btoa(binary)
}

function decode(text: string) {
  const input = text.replace(/\s/g, '')
  if (!input) throw new Error('请输入 Base64 编码')
  let binary: string
  try {
    binary = atob(input)
  } catch {
    throw new Error('Base64 格式有误，请检查字符和末尾的填充符。')
  }
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0))
  try {
    return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
  } catch {
    throw new Error('解码结果不是有效的 UTF-8 文本，请检查原始数据是否为图片或其他二进制文件。')
  }
}

const actions = [
  { label: '编码', icon: ArrowRight, run: encode },
  { label: '解码', icon: ArrowLeft, run: decode },
]
</script>

<template>
  <TextTool :actions="actions" example="你好，WebTools 👋" placeholder="输入文本或 Base64 编码" />
</template>
