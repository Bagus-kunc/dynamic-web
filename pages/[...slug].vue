<template>
  <div>
    <div v-if="pageStore.isLoading" class="flex justify-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
    </div>

    <div v-else-if="pageStore.currentLayout" class="animate-in fade-in slide-in-from-bottom-5 duration-700">
      <component 
        v-for="(block, index) in pageStore.currentLayout.blocks" 
        :key="index"
        :is="resolveBlock(block.type)"
        v-bind="block.props"
      />
    </div>

    <!-- Fallback if no layout exists -->
    <div v-else class="py-20 text-center">
      <h2 class="text-3xl font-bold mb-4">Halaman {{ route.path }}</h2>
      <p class="text-gray-400">Belum ada konten khusus untuk halaman ini. Anda bisa menambahkannya melalui database.</p>
    </div>
  </div>
</template>

<script setup>
import Hero from '~/components/blocks/Hero.vue'
import Stats from '~/components/blocks/Stats.vue'

const route = useRoute()
const pageStore = usePageStore()

// Fetch layout whenever the path changes
watch(() => route.path, (newPath) => {
  pageStore.fetchLayout(newPath)
}, { immediate: true })

const resolveBlock = (type) => {
  const blocks = {
    Hero,
    Stats
  }
  return blocks[type] || null
}
</script>
