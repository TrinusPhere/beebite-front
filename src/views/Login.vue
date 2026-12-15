<script setup>
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { LogIn, Lock, User, AlertCircle, HelpCircle, X, KeyRound } from "lucide-vue-next";
import BaseButton from "@/components/BaseButton.vue";
import BeeBiteLogo from "@/components/ui/BeeBiteLogo.vue";
import { authState } from "@/utils/auth"; // Importar authState

const router = useRouter();
const loading = ref(false);
const errorMessage = ref("");
const showForgotModal = ref(false);

const form = reactive({
  login: "",
  password: "",
});

const handleLogin = async () => {
  loading.value = true;
  errorMessage.value = "";

  try {
    const success = await authState.login(form.login, form.password);
    if (success) {
      if (authState.isSuperAdmin()) {
        router.push("/platform/overview");
      } else {
        router.push("/pedidos");
      }
    }
  } catch (error) {
    if (error.response && error.response.status === 401) {
      errorMessage.value = "Usuário ou senha incorretos. Tente novamente.";
    } else if (error.response && error.response.status === 403) {
      errorMessage.value =
        error.response?.data?.message ||
        "Acesso bloqueado: unidade suspensa ou inativa.";
    } else {
      errorMessage.value =
        "Erro ao conectar com o servidor. Tente novamente mais tarde.";
    }
  } finally {
    form.password = "";
    loading.value = false;
  }
};
</script>

<template>
  <div class="min-h-screen bg-slate-50 flex items-center justify-center p-4">
    <div class="w-full max-w-md">
      <!-- Logo/Header -->
      <div class="text-center mb-6">
        <div class="flex justify-center mb-2 transform transition-transform hover:scale-105 duration-300">
          <BeeBiteLogo variant="stacked" />
        </div>
        <p class="text-xs font-bold uppercase tracking-widest text-slate-400 mt-1">
          Controle de Vendas & Delivery
        </p>
      </div>

      <!-- Card de Login -->
      <div
        class="bg-white border border-slate-200 p-8 rounded-3xl shadow-xl relative overflow-hidden"
      >
        <!-- Barra de Erro Reativa -->
        <transition
          enter-active-class="transition duration-300 ease-out"
          enter-from-class="transform -translate-y-4 opacity-0"
          enter-to-class="transform translate-y-0 opacity-100"
          leave-active-class="transition duration-200 ease-in"
          leave-from-class="transform translate-y-0 opacity-100"
          leave-to-class="transform -translate-y-4 opacity-0"
        >
          <div
            v-if="errorMessage"
            class="mb-6 p-3 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600 text-sm"
          >
            <AlertCircle :size="18" />
            {{ errorMessage }}
          </div>
        </transition>

        <form @submit.prevent="handleLogin" class="space-y-6">
          <div class="space-y-2">
            <label class="text-sm font-bold text-slate-700 ml-1">Usuário</label>
            <div class="relative group">
              <User
                class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-500 transition-colors"
                :size="20"
              />
              <input
                v-model="form.login"
                type="text"
                autocomplete="username"
                placeholder="Digite seu usuário"
                required
                class="w-full bg-slate-50 border border-slate-200 text-slate-900 pl-12 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          <div class="space-y-2">
            <div class="flex justify-between items-center ml-1">
              <label class="text-sm font-bold text-slate-700">Senha</label>
              <button
                type="button"
                @click="showForgotModal = true"
                class="text-xs text-orange-600 font-bold hover:underline transition-colors"
              >
                Esqueceu a senha?
              </button>
            </div>
            <div class="relative group">
              <Lock
                class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-orange-500 transition-colors"
                :size="20"
              />
              <input
                v-model="form.password"
                type="password"
                autocomplete="current-password"
                placeholder="••••••••"
                required
                class="w-full bg-slate-50 border border-slate-200 text-slate-900 pl-12 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 outline-none transition-all placeholder:text-slate-400"
              />
            </div>
          </div>

          <BaseButton
            type="submit"
            variant="primary"
            class="w-full py-4 text-lg font-bold"
            :loading="loading"
          >
            <LogIn :size="20" />
            Acessar Painel
          </BaseButton>
        </form>
      </div>
    </div>

    <!-- Modal Esqueceu a Senha -->
    <div
      v-if="showForgotModal"
      class="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
      @click.self="showForgotModal = false"
    >
      <div class="bg-white border border-slate-200 rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-5">
        <div class="flex items-start justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-2xl bg-orange-50 text-orange-600 flex items-center justify-center shrink-0">
              <KeyRound :size="22" />
            </div>
            <div>
              <h2 class="text-base font-black text-slate-900">Recuperação de Senha</h2>
              <p class="text-xs text-slate-500">Acesso protegido por administrador</p>
            </div>
          </div>
          <button
            type="button"
            @click="showForgotModal = false"
            class="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X :size="18" />
          </button>
        </div>

        <div class="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2.5 text-sm text-slate-600">
          <p class="flex items-start gap-2">
            <HelpCircle :size="18" class="text-orange-500 shrink-0 mt-0.5" />
            <span>
              Por segurança do PDV, a redefinição de senha é feita pelo
              <strong>Administrador</strong> ou <strong>Gerente</strong> da sua unidade.
            </span>
          </p>
          <ol class="list-decimal list-inside text-xs text-slate-500 space-y-1 pl-1">
            <li>Peça ao gestor para acessar <strong>Usuários</strong> no painel BeeBite.</li>
            <li>Ele poderá definir uma nova senha temporária em 1 clique no botão <strong>Redefinir Senha</strong>.</li>
            <li>Após entrar, você poderá trocar sua senha em <strong>Meu Perfil</strong>.</li>
          </ol>
        </div>

        <div class="flex justify-end">
          <BaseButton variant="primary" @click="showForgotModal = false">
            Entendi
          </BaseButton>
        </div>
      </div>
    </div>
  </div>
</template>
