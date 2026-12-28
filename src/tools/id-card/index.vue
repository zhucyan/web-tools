<script setup lang="ts">
import { ref } from "vue";
import { useClipboard } from "@vueuse/core";
import { Copy, RefreshCw } from "@lucide/vue";
import { NButton, NDatePicker, NInputNumber, NSelect, useMessage } from "naive-ui";
import { generate, regions } from "./generate";

const region = ref<string | null>(null);
const date = ref<string | null>(null);
const sex = ref("all");
const sexes = [
  { label: "随机", value: "all" },
  { label: "男", value: "male" },
  { label: "女", value: "female" },
];
const count = ref<number | null>(1);
const rows = ref(generate(1, null, null, "all"));
const message = useMessage();
const { copy } = useClipboard({ legacy: true });

function refresh() {
  if (count.value) rows.value = generate(count.value, region.value, date.value, sex.value);
}

async function copyText(value: string) {
  try {
    await copy(value);
    message.success("已复制测试号码");
  } catch {
    message.error("复制失败，请手动选择号码");
  }
}
</script>

<template>
  <p class="notice">
    仅供表单测试。号码按规则随机生成，可能与真实号码重合，不能用于证明身份或实名认证。
  </p>
  <form class="toolbar flex flex-wrap items-end gap-3" @submit.prevent="refresh">
    <div class="field region">
      地址码
      <NSelect
        v-model:value="region"
        :options="regions"
        filterable
        clearable
        placeholder="随机地区（可输入区县或代码）"
        aria-label="地址码"
      />
    </div>
    <div class="field date">
      出生日期
      <NDatePicker
        v-model:formatted-value="date"
        type="date"
        value-format="yyyy-MM-dd"
        clearable
        placeholder="随机（1970–2005）"
        :is-date-disabled="
          (time: number) => time > Date.now() || time < new Date(1900, 0, 1).getTime()
        "
      />
    </div>
    <div class="field">
      性别
      <NSelect v-model:value="sex" :options="sexes" aria-label="性别" />
    </div>
    <div class="field">
      数量（1–100）
      <NInputNumber
        v-model:value="count"
        :min="1"
        :max="100"
        :precision="0"
        :input-props="{ 'aria-label': '数量' }"
      />
    </div>
    <NButton type="primary" attr-type="submit" :disabled="!count">
      <template #icon><RefreshCw :size="16" /></template>生成号码
    </NButton>
  </form>
  <div class="editors">
    <section>
      <div class="bar flex items-center justify-between">
        <strong aria-live="polite">测试号码（{{ rows.length }}）</strong>
        <button @click="copyText(rows.map((row) => row.number).join('\n'))">
          <Copy />复制全部
        </button>
      </div>
      <ol>
        <li v-for="row in rows" :key="row.number">
          <code>{{ row.number }}</code>
          <span>{{ row.area }}</span>
          <span>{{ row.birthday }} · {{ row.sex }}</span>
          <button aria-label="复制号码" @click="copyText(row.number)"><Copy /></button>
        </li>
      </ol>
    </section>
  </div>
  <div class="info">
    <strong>身份证号码校验规则</strong>
    <ul>
      <li>长度必须为18位</li>
      <li>前17位必须是数字</li>
      <li>最后一位可以是数字或字母X（大小写均可）</li>
      <li>校验码必须符合国家标准GB11643-1999</li>
      <li>出生日期必须有效</li>
      <li>地区编码必须符合国家标准</li>
    </ul>
  </div>
</template>

<style scoped>
.notice {
  background: var(--tint);
  padding: 12px 16px;
  border-radius: 10px;
  margin-bottom: 20px;
  color: var(--text);
}
.field {
  display: grid;
  gap: 6px;
  min-width: 0;
  flex: 1 1 110px;
}
.field.region {
  flex: 3 1 270px;
}
.field.date {
  flex: 2 1 210px;
}
ol {
  margin: 0;
  padding: 0;
  max-height: 55dvh;
  overflow: auto;
}
ol > li {
  display: grid;
  align-items: center;
  grid-template-columns: auto 1fr auto auto;
  gap: 16px;
  padding: 12px 18px;
}
 ol > li + li {
  border-top: 1px solid var(--line);
}
code {
  user-select: all;
  font:
    16px Consolas,
    monospace;
}
li span {
  color: var(--muted);
  font-size: 13px;
}
li button {
  display: flex;
  padding: 9px;
}
@container (max-width: 700px) {
  li {
    grid-template-columns: 1fr auto;
    gap: 6px;
    padding: 12px;
  }
  li span {
    grid-column: 1;
  }
  li button {
    grid-column: 2;
    grid-row: 1;
  }
  .field.date,
  .field.region {
    flex-basis: 100%;
  }
}
.info {
  margin-top: 25px;
  font-size: 14px;
}

.info ul {
   list-style-type: disc;
  padding-left: 40px;
}

.info li {
  border-top: 0;
}
</style>
