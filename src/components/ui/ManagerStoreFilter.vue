<script setup>
import { computed } from "vue";
import { Store } from "lucide-vue-next";
import { authState } from "@/utils/auth";

const props = defineProps({
  modelValue: {
    type: String,
    default: "",
  },
});

const emit = defineEmits(["update:modelValue", "change"]);

const stores = computed(() =>
  Array.isArray(authState.accessibleStores)
    ? authState.accessibleStores.filter((s) => s.storeActive !== false)
    : [],
);

const showFilter = computed(() => stores.value.length > 1);

const onSelectChange = (event) => {
  const val = event.target.value;
  emit("update:modelValue", val);
  emit("change", val);
};
</script>

<template>
  <div
    v-if="showFilter"
    class="inline-flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5 shadow-sm"
  >
    <Store :size="15" class="text-orange-500 shrink-0" />
    <span class="text-[11px] font-bold text-slate-500 uppercase tracking-wide hidden sm:inline">
      Visão:
    </span>
    <select
      :value="modelValue"
      @change="onSelectChange"
      class="bg-transparent text-xs font-bold text-slate-800 outline-none cursor-pointer pr-1"
    >
      <option value="">Loja Atual (Ativa)</option>
      <option value="all">Todas as Lojas (Consolidado)</option>
      <option
        v-for="store in stores"
        :key="store.storeId"
        :value="store.storeId"
      >
        {{ store.storeName }}
      </option>
    </select>
  </div>
</template>
