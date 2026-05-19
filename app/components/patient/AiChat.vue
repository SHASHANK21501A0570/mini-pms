<script setup lang="ts">
const props = defineProps<{ patientId: string }>();

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const messages = ref<Message[]>([]);
const input = ref('');
const loading = ref(false);
const errorMsg = ref('');
const chatContainer = ref<HTMLElement | null>(null);

const quickPrompts = [
  'Summarize this patient\'s allergy risks',
  'Are there any drug interactions I should know about?',
  'What should I watch out for before prescribing antibiotics?',
];

async function send(text?: string) {
  const message = (text ?? input.value).trim();
  if (!message || loading.value) return;

  messages.value.push({ role: 'user', content: message });
  input.value = '';
  loading.value = true;
  errorMsg.value = '';

  await nextTick();
  chatContainer.value?.scrollTo({ top: chatContainer.value.scrollHeight, behavior: 'smooth' });

  try {
    const { response } = await $fetch<{ response: string }>(`/api/patient/${props.patientId}/ai-chat`, {
      method: 'POST',
      body: { message },
    });
    messages.value.push({ role: 'assistant', content: response });
  } catch (e: any) {
    errorMsg.value = e?.data?.statusMessage ?? 'Failed to get a response.';
  } finally {
    loading.value = false;
    await nextTick();
    chatContainer.value?.scrollTo({ top: chatContainer.value.scrollHeight, behavior: 'smooth' });
  }
}

function handleEnter(e: KeyboardEvent) {
  if (!e.shiftKey) {
    e.preventDefault();
    send();
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <!-- Quick prompts -->
    <div v-if="messages.length === 0" class="space-y-3">
      <p class="text-sm text-gray-500 dark:text-gray-400">Paste a medical history summary or try a quick prompt:</p>
      <div class="flex flex-wrap gap-2">
        <UButton
          v-for="prompt in quickPrompts"
          :key="prompt"
          size="xs"
          color="neutral"
          variant="outline"
          @click="send(prompt)"
        >
          {{ prompt }}
        </UButton>
      </div>
    </div>

    <!-- Messages -->
    <div
      v-if="messages.length > 0"
      ref="chatContainer"
      class="space-y-4 max-h-96 overflow-y-auto pr-1"
    >
      <div
        v-for="(msg, i) in messages"
        :key="i"
        :class="msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'"
      >
        <div
          :class="[
            'rounded-lg px-4 py-3 text-sm max-w-[85%] whitespace-pre-wrap',
            msg.role === 'user'
              ? 'bg-primary-500 text-white'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100'
          ]"
        >
          {{ msg.content }}
        </div>
      </div>

      <div v-if="loading" class="flex justify-start">
        <div class="bg-gray-100 dark:bg-gray-800 rounded-lg px-4 py-3">
          <div class="flex gap-1 items-center">
            <span class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay:0ms" />
            <span class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay:150ms" />
            <span class="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style="animation-delay:300ms" />
          </div>
        </div>
      </div>
    </div>

    <p v-if="errorMsg" class="text-sm text-red-500">{{ errorMsg }}</p>

    <!-- Input -->
    <div class="flex gap-2 items-end">
      <UTextarea
        v-model="input"
        placeholder="Paste patient history or ask a question... (Shift+Enter for new line)"
        :rows="3"
        class="flex-1"
        @keydown.enter="handleEnter"
      />
      <UButton
        icon="i-lucide-send"
        :loading="loading"
        :disabled="!input.trim()"
        @click="send()"
      />
    </div>
  </div>
</template>
