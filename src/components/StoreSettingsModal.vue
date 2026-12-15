<script setup>
import { ref, onMounted } from "vue";
import { X, Save, Clock, Power, FileText, CheckCircle2, AlertTriangle } from "lucide-vue-next";
import BaseButton from "@/components/BaseButton.vue";
import { storeService } from "@/services/storeService";
import { fiscalService } from "@/services/fiscalService";
import { notify } from "@/services/notificationService";

const emit = defineEmits(["close"]);

const activeTab = ref("general"); // 'general' | 'fiscal'
const loading = ref(false);
const saving = ref(false);

const fiscalForm = ref({
  provider: "FOCUS_NFE",
  environment: "HOMOLOGACAO",
  apiToken: "",
  hasApiToken: false,
  readyForNfce: false,
  cnpj: "",
  legalName: "",
  tradeName: "",
  stateRegistration: "",
  taxRegime: 1,
  street: "",
  streetNumber: "",
  complement: "",
  neighborhood: "",
  cityName: "São Luís",
  cityIbgeCode: "2111300",
  stateUf: "MA",
  zipCode: "",
  nfceSerie: 1,
  nfceNextNumber: 1,
  cscId: "",
  cscToken: "",
  hasCscToken: false,
  defaultNcm: "21069090",
  defaultCfop: "5102",
  defaultCsosn: "102",
});

const storeInfo = ref({
  name: "",
  logoUrl: "",
  isOpen: false,
  address: "",
  openingHours: "",
});

const autoSchedule = ref(false);
const schedule = ref({
  MONDAY: { start: "08:00", end: "22:00", active: true },
  TUESDAY: { start: "08:00", end: "22:00", active: true },
  WEDNESDAY: { start: "08:00", end: "22:00", active: true },
  THURSDAY: { start: "08:00", end: "22:00", active: true },
  FRIDAY: { start: "08:00", end: "22:00", active: true },
  SATURDAY: { start: "08:00", end: "22:00", active: true },
  SUNDAY: { start: "08:00", end: "22:00", active: false },
});

const dayLabels = {
  MONDAY: "Segunda",
  TUESDAY: "Terça",
  WEDNESDAY: "Quarta",
  THURSDAY: "Quinta",
  FRIDAY: "Sexta",
  SATURDAY: "Sábado",
  SUNDAY: "Domingo"
};

const fetchStore = async () => {
  loading.value = true;
  try {
    const [res, fiscalRes] = await Promise.all([
      storeService.getStore(),
      fiscalService.getConfig().catch(() => null),
    ]);
    storeInfo.value = res;
    if (res.openingHours) {
      try {
        const parsed = JSON.parse(res.openingHours);
        if (parsed.schedule) schedule.value = parsed.schedule;
        if (typeof parsed.autoSchedule === "boolean") autoSchedule.value = parsed.autoSchedule;
      } catch (e) {
        // ignore
      }
    }
    if (fiscalRes) {
      fiscalForm.value = {
        ...fiscalForm.value,
        ...fiscalRes,
        apiToken: "",
        cscToken: "",
      };
    }
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
  }
};

const save = async () => {
  saving.value = true;
  try {
    if (activeTab.value === "fiscal") {
      const updated = await fiscalService.saveConfig({
        provider: fiscalForm.value.provider,
        environment: fiscalForm.value.environment,
        apiToken: fiscalForm.value.apiToken || null,
        cnpj: fiscalForm.value.cnpj,
        legalName: fiscalForm.value.legalName,
        tradeName: fiscalForm.value.tradeName,
        stateRegistration: fiscalForm.value.stateRegistration,
        taxRegime: Number(fiscalForm.value.taxRegime || 1),
        street: fiscalForm.value.street,
        streetNumber: fiscalForm.value.streetNumber,
        complement: fiscalForm.value.complement,
        neighborhood: fiscalForm.value.neighborhood,
        cityName: fiscalForm.value.cityName,
        cityIbgeCode: fiscalForm.value.cityIbgeCode,
        stateUf: fiscalForm.value.stateUf,
        zipCode: fiscalForm.value.zipCode,
        nfceSerie: Number(fiscalForm.value.nfceSerie || 1),
        nfceNextNumber: Number(fiscalForm.value.nfceNextNumber || 1),
        cscId: fiscalForm.value.cscId,
        cscToken: fiscalForm.value.cscToken || null,
        defaultNcm: fiscalForm.value.defaultNcm,
        defaultCfop: fiscalForm.value.defaultCfop,
        defaultCsosn: fiscalForm.value.defaultCsosn,
      });
      fiscalForm.value = {
        ...fiscalForm.value,
        ...updated,
        apiToken: "",
        cscToken: "",
      };
      notify({
        type: "success",
        title: "Configuração fiscal salva",
        message: updated.readyForNfce
          ? "Dados da Focus NFe (SEFAZ-MA) prontos para emissão de NFC-e!"
          : "Configuração salva. Complete os campos obrigatórios para habilitar a emissão.",
      });
      return;
    }

    storeInfo.value.openingHours = JSON.stringify({
      autoSchedule: autoSchedule.value,
      schedule: schedule.value
    });
    
    await storeService.updateStore(storeInfo.value);
    emit("close");
  } catch (e) {
    console.error("Erro ao salvar loja:", e);
    notify({
      type: "error",
      title: "Erro ao salvar",
      message: e.response?.data?.message || "Erro ao salvar configurações da loja.",
    });
  } finally {
    saving.value = false;
  }
};

const toggleStoreOpen = async () => {
  storeInfo.value.isOpen = !storeInfo.value.isOpen;
};

onMounted(() => {
  fetchStore();
});
</script>

<template>
  <teleport to="body">
    <div class="fixed inset-0 flex items-start justify-center p-4 sm:p-8 bg-slate-900/50 backdrop-blur-sm overflow-y-auto" style="z-index: 99999;">
      <div class="bg-white rounded-2xl w-full max-w-2xl flex flex-col shadow-2xl shrink-0 my-auto overflow-hidden">
        <div class="px-4 sm:px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0 rounded-t-2xl">
          <div>
            <h2 class="text-lg sm:text-xl font-bold text-slate-800">Configurações da Loja</h2>
            <p class="text-xs sm:text-sm text-slate-500">Horários, funcionamento e emissão fiscal (NFC-e)</p>
          </div>
          <button @click="emit('close')" class="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-200 rounded-lg transition-colors">
            <X :size="20" />
          </button>
        </div>

        <!-- Abas -->
        <div class="px-4 sm:px-6 pt-3 bg-white border-b border-slate-100 flex gap-2">
          <button
            type="button"
            @click="activeTab = 'general'"
            :class="[
              'px-4 py-2 text-xs font-bold rounded-t-xl border-b-2 transition-colors flex items-center gap-1.5',
              activeTab === 'general'
                ? 'border-orange-500 text-orange-600 bg-orange-50/40'
                : 'border-transparent text-slate-500 hover:text-slate-800',
            ]"
          >
            <Clock :size="15" /> Horários & Funcionamento
          </button>
          <button
            type="button"
            @click="activeTab = 'fiscal'"
            :class="[
              'px-4 py-2 text-xs font-bold rounded-t-xl border-b-2 transition-colors flex items-center gap-1.5',
              activeTab === 'fiscal'
                ? 'border-orange-500 text-orange-600 bg-orange-50/40'
                : 'border-transparent text-slate-500 hover:text-slate-800',
            ]"
          >
            <FileText :size="15" /> Fiscal (NFC-e · SEFAZ-MA)
          </button>
        </div>

        <div class="p-4 sm:p-6 space-y-6 sm:space-y-8" v-if="!loading && activeTab === 'general'">
          <!-- Manual Toggle -->
          <div class="p-4 sm:p-5 border border-slate-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors" :class="storeInfo.isOpen ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'">
            <div>
              <h3 class="font-bold text-base sm:text-lg" :class="storeInfo.isOpen ? 'text-emerald-700' : 'text-rose-700'">
                {{ storeInfo.isOpen ? 'Loja Aberta' : 'Loja Fechada' }}
              </h3>
              <p class="text-xs sm:text-sm mt-1" :class="storeInfo.isOpen ? 'text-emerald-600' : 'text-rose-600'">
                {{ storeInfo.isOpen ? 'Recebendo pedidos.' : 'Nenhum pedido pode ser feito agora.' }}
              </p>
            </div>
            <button @click="toggleStoreOpen" class="w-full sm:w-auto justify-center px-4 py-2 sm:py-3 rounded-lg font-bold flex items-center gap-2 transition-all shadow-sm" :class="storeInfo.isOpen ? 'bg-rose-500 text-white hover:bg-rose-600' : 'bg-emerald-500 text-white hover:bg-emerald-600'">
              <Power :size="18" />
              {{ storeInfo.isOpen ? 'Fechar Loja' : 'Abrir Loja' }}
            </button>
          </div>

          <div class="space-y-4">
            <div class="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div>
                <h3 class="font-bold text-slate-800 flex items-center gap-2 text-sm sm:text-base">
                  <Clock :size="18" class="text-orange-500" />
                  Horário Automático
                </h3>
                <p class="text-xs sm:text-sm text-slate-500 mt-1 max-w-[280px] sm:max-w-none">
                  Abre e fecha a loja sozinho.
                </p>
              </div>
              <div @click="autoSchedule = !autoSchedule" class="w-11 h-6 rounded-full p-0.5 transition-colors duration-200 ease-in-out cursor-pointer flex items-center shrink-0" :class="autoSchedule ? 'bg-emerald-500' : 'bg-rose-500'">
                <div class="bg-white w-5 h-5 rounded-full shadow-sm transition-transform duration-200 ease-in-out" :style="autoSchedule ? 'transform: translateX(20px);' : 'transform: translateX(0px);'"></div>
              </div>
            </div>

            <div class="space-y-3 mt-4" :class="!autoSchedule ? 'opacity-50 pointer-events-none' : ''">
              <div v-for="(dayData, dayKey) in schedule" :key="dayKey" class="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-3 sm:p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
                <div class="flex items-center justify-between sm:justify-start gap-4 sm:w-40">
                  <div class="font-semibold text-slate-700 text-sm">
                    {{ dayLabels[dayKey] }}
                  </div>
                  <div @click="dayData.active = !dayData.active" class="w-9 h-5 rounded-full p-0.5 transition-colors duration-200 ease-in-out cursor-pointer flex items-center shrink-0" :class="dayData.active ? 'bg-emerald-500' : 'bg-rose-500'">
                    <div class="bg-white w-4 h-4 rounded-full shadow-sm transition-transform duration-200 ease-in-out" :style="dayData.active ? 'transform: translateX(16px);' : 'transform: translateX(0px);'"></div>
                  </div>
                </div>

                <div class="flex items-center gap-2 sm:gap-4 justify-start" v-if="dayData.active">
                  <input type="time" v-model="dayData.start" class="w-28 sm:w-32 bg-slate-50 border border-slate-200 rounded-lg px-2 sm:px-3 py-2 text-sm sm:text-base outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all text-center">
                  <span class="text-slate-400 text-xs sm:text-sm font-medium">até</span>
                  <input type="time" v-model="dayData.end" class="w-28 sm:w-32 bg-slate-50 border border-slate-200 rounded-lg px-2 sm:px-3 py-2 text-sm sm:text-base outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition-all text-center">
                </div>
                <div class="flex-1 text-sm text-slate-400 italic bg-slate-50 px-3 py-2 rounded-lg text-center" v-else>
                  Fechado
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Aba Fiscal NFC-e (Focus NFe / SEFAZ-MA) -->
        <div class="p-4 sm:p-6 space-y-5 text-xs" v-if="!loading && activeTab === 'fiscal'">
          <div
            :class="[
              'p-3.5 rounded-xl border flex items-center gap-2.5 font-semibold',
              fiscalForm.readyForNfce
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-amber-50 border-amber-200 text-amber-800',
            ]"
          >
            <CheckCircle2 v-if="fiscalForm.readyForNfce" :size="18" class="text-emerald-600 shrink-0" />
            <AlertTriangle v-else :size="18" class="text-amber-600 shrink-0" />
            <span>
              {{
                fiscalForm.readyForNfce
                  ? "Pronto para emitir NFC-e (Modelo 65) via Focus NFe."
                  : "Preencha Token Focus NFe, CNPJ, Razão Social, Inscrição Estadual e Endereço completo para habilitar a NFC-e."
              }}
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label class="block font-bold text-slate-700">
              Ambiente SEFAZ-MA
              <select v-model="fiscalForm.environment" class="mt-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <option value="HOMOLOGACAO">Homologação (Testes)</option>
                <option value="PRODUCAO">Produção (Validade Jurídica)</option>
              </select>
            </label>
            <label class="block font-bold text-slate-700">
              Token API Focus NFe {{ fiscalForm.hasApiToken ? "(Salvo ✓)" : "*" }}
              <input
                v-model="fiscalForm.apiToken"
                type="password"
                :placeholder="fiscalForm.hasApiToken ? 'Deixe vazio para manter o atual' : 'Cole o token da Focus NFe'"
                class="mt-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
              />
            </label>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label class="block font-bold text-slate-700">
              CNPJ do Emitente *
              <input v-model="fiscalForm.cnpj" placeholder="Somente números (14 dígitos)" class="mt-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2" />
            </label>
            <label class="block font-bold text-slate-700">
              Inscrição Estadual (IE) *
              <input v-model="fiscalForm.stateRegistration" placeholder="Somente números" class="mt-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2" />
            </label>
            <label class="block font-bold text-slate-700">
              Razão Social *
              <input v-model="fiscalForm.legalName" placeholder="Razão Social oficial" class="mt-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2" />
            </label>
            <label class="block font-bold text-slate-700">
              Regime Tributário (CRT)
              <select v-model="fiscalForm.taxRegime" class="mt-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
                <option :value="1">1 - Simples Nacional</option>
                <option :value="2">2 - Simples Nacional (Excesso)</option>
                <option :value="3">3 - Regime Normal</option>
              </select>
            </label>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label class="block font-bold text-slate-700 sm:col-span-2">
              Logradouro *
              <input v-model="fiscalForm.street" placeholder="Rua / Avenida" class="mt-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2" />
            </label>
            <label class="block font-bold text-slate-700">
              Número *
              <input v-model="fiscalForm.streetNumber" placeholder="Ex: 123" class="mt-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2" />
            </label>
            <label class="block font-bold text-slate-700">
              Bairro *
              <input v-model="fiscalForm.neighborhood" placeholder="Ex: Renascença" class="mt-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2" />
            </label>
            <label class="block font-bold text-slate-700">
              Município (IBGE: {{ fiscalForm.cityIbgeCode }})
              <input v-model="fiscalForm.cityName" placeholder="São Luís" class="mt-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2" />
            </label>
            <label class="block font-bold text-slate-700">
              CEP *
              <input v-model="fiscalForm.zipCode" placeholder="65000000" class="mt-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2" />
            </label>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
            <label class="block font-bold text-slate-700">
              NCM Padrão
              <input v-model="fiscalForm.defaultNcm" placeholder="21069090" class="mt-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2" />
            </label>
            <label class="block font-bold text-slate-700">
              CFOP Padrão
              <input v-model="fiscalForm.defaultCfop" placeholder="5102" class="mt-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2" />
            </label>
            <label class="block font-bold text-slate-700">
              CSOSN Padrão
              <input v-model="fiscalForm.defaultCsosn" placeholder="102" class="mt-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2" />
            </label>
          </div>
        </div>

        <div class="p-4 sm:p-6 flex flex-col-reverse sm:flex-row justify-end gap-2 sm:gap-3 border-t border-slate-100 bg-slate-50 shrink-0 rounded-b-2xl">
          <BaseButton variant="secondary" @click="emit('close')" class="w-full sm:w-auto justify-center">Cancelar</BaseButton>
          <BaseButton variant="primary" @click="save" :loading="saving" class="w-full sm:w-auto justify-center">
            <Save :size="18" class="mr-2" />
            Salvar Configurações
          </BaseButton>
        </div>
      </div>
    </div>
  </teleport>
</template>

<style scoped>
/* Bulletproof classes bypassing Tailwind JIT cache */
.bg-rose-500 { background-color: #f43f5e !important; }
.bg-emerald-500 { background-color: #10b981 !important; }
</style>
