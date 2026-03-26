<template>
  <div class="py-16 md:py-24">
    <h1 class="text-5xl md:text-6xl font-extrabold mb-6 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
      {{ props.title }}
    </h1>
    <p class="text-xl text-gray-400 max-w-2xl mb-10 leading-relaxed">
      {{ props.subtitle }}
    </p>
    <div v-if="props.ctaText" class="flex space-x-4">
      <button 
        @click="handleAction"
        class="px-8 py-3 bg-blue-600 hover:bg-blue-700 rounded-xl font-bold transition-all shadow-lg shadow-blue-500/20"
      >
        {{ props.ctaText }}
      </button>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  title: String,
  subtitle: String,
  ctaText: String,
  ctaAction: String
})

const menuStore = useMenuStore()

const handleAction = () => {
  if (props.ctaAction === 'edit_mode') {
    menuStore.isEditMode = true
  }
}
</script>
