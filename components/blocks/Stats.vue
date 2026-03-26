<template>
  <section class="grid grid-cols-1 md:grid-cols-3 gap-6 my-12">
    <div 
      v-for="(stat, index) in props.items" 
      :key="index"
      class="p-6 bg-gray-900 border border-gray-800 rounded-2xl hover:border-blue-500/30 transition-all group"
    >
      <div class="flex items-center justify-between mb-4">
        <div class="w-12 h-12 bg-blue-600/10 rounded-xl flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
          <img v-if="stat.icon?.startsWith('http')" :src="stat.icon" class="w-6 h-6 object-contain" />
          <component v-else :is="stat.icon" class="w-6 h-6" />
        </div>
        <span class="text-2xl font-black text-white/50 group-hover:text-blue-500/50 transition-colors">
          {{ stat.value }}
        </span>
      </div>
      <h3 class="text-lg font-bold text-gray-200">{{ stat.label }}</h3>
    </div>
  </section>
</template>

<script setup>
import { LayoutDashboard, GripVertical, Upload, Activity, Box, Terminal } from 'lucide-vue-next'

const props = defineProps({
  items: {
    type: Array,
    default: () => []
  }
})

defineOptions({
  components: {
    LayoutDashboard, GripVertical, Upload, Activity, Box, Terminal
  }
})
</script>
