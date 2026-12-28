import { defineStore } from "pinia";
import { useDark, useToggle } from "@vueuse/core";

export const useThemeStore = defineStore("theme", () => {
  const dark = useDark({ storageKey: "web-tools-theme", initialValue: "dark" });
  const toggle = useToggle(dark);
  return { dark, toggle };
});
