import type { RouteRecordRaw } from "vue-router";
import {
  Braces,
  FileJson,
  FileType2,
  Link2,
  Binary,
  Image,
  Shrink,
  Fingerprint,
  IdCard,
  QrCode,
  GitCompareArrows,
  Palette,
} from "@lucide/vue";

// 侧栏和首页按此数组的顺序展示工具。
export const toolRoutes = [
  {
    path: "/tools/json",
    name: "json",
    component: () => import("../tools/json/index.vue"),
    meta: {
      title: "JSON 格式化",
      description: "格式化、压缩并校验 JSON 数据",
      icon: Braces,
    },
  },
  {
    path: "/tools/json-editor",
    name: "json-editor",
    component: () => import("../tools/json-editor/index.vue"),
    meta: {
      title: "代码编辑器",
      description: "在 Monaco 编辑器中直接格式化、压缩和查找替换 JSON 内容",
      icon: FileJson,
    },
  },
  {
    path: "/tools/text-diff",
    name: "text-diff",
    component: () => import("../tools/text-diff/index.vue"),
    meta: {
      title: "文本对比",
      description: "并排对比两段文本，标出新增、删除的行和行内修改的字符",
      icon: GitCompareArrows,
    },
  },
  {
    path: "/tools/json-to-ts",
    name: "json-to-ts",
    component: () => import("../tools/json-to-ts/index.vue"),
    meta: {
      title: "JSON 转 TypeScript",
      description: "从 JSON 数据生成 interface 或 type，自动推断嵌套结构、可选字段和联合类型",
      icon: FileType2,
    },
  },

  {
    path: "/tools/image-base64",
    name: "image-base64",
    component: () => import("../tools/image-base64/index.vue"),
    meta: {
      title: "图片转 Base64",
      description: "选择、拖入或粘贴本地图片，生成 Data URL 或纯 Base64 编码",
      icon: Image,
    },
  },
  {
    path: "/tools/base64",
    name: "base64",
    component: () => import("../tools/base64/index.vue"),
    meta: {
      title: "Base64 编解码",
      description: "在 UTF-8 文本与 Base64 之间转换，支持中文、表情和多行文本",
      icon: Binary,
    },
  },
  {
    path: "/tools/url",
    name: "url",
    component: () => import("../tools/url/index.vue"),
    meta: {
      title: "URL 编解码",
      description: "对 URL 参数值进行百分号编码或解码",
      icon: Link2,
    },
  },
  {
    path: "/tools/image-compress",
    name: "image-compress",
    component: () => import("../tools/image-compress/index.vue"),
    meta: {
      title: "图片压缩",
      description: "调整图片质量和尺寸，对比压缩效果，导出 WebP、JPEG 或 PNG",
      icon: Shrink,
    },
  },
  {
    path: "/tools/uuid",
    name: "uuid",
    component: () => import("../tools/uuid/index.vue"),
    meta: {
      title: "UUID 生成器",
      description: "批量生成随机 UUID，可切换大小写和连字符格式",
      icon: Fingerprint,
    },
  },
  {
    path: "/tools/id-card",
    name: "id-card",
    component: () => import("../tools/id-card/index.vue"),
    meta: {
      title: "身份证号码生成器",
      description: "按地区、出生日期和性别生成符合 18 位格式与校验规则的测试号码",
      icon: IdCard,
    },
  },
  {
    path: "/tools/qrcode",
    name: "qrcode",
    component: () => import("../tools/qrcode/index.vue"),
    meta: {
      title: "二维码生成器",
      description: "将网址或文本转为二维码，可调整尺寸和纠错等级，下载 PNG 或 SVG",
      icon: QrCode,
    },
  },
  {
    path: "/tools/color-converter",
    name: "color-converter",
    component: () => import("../tools/color-converter/index.vue"),
    meta: {
      title: "颜色转换",
      description: "实时转换 HEX、RGB、HSL、HWB、OKLCH 和 Lab 颜色值，支持取色和透明度调节",
      icon: Palette,
    },
  },
] satisfies RouteRecordRaw[];
