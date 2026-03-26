<template>
  <aside 
    class="flex flex-col h-screen bg-gray-900 text-white transition-all duration-300 border-r border-gray-800"
    :class="[isCollapsed ? 'w-20' : 'w-64']"
  >
    <!-- Header -->
    <div class="p-6 flex items-center justify-between">
      <h1 v-if="!isCollapsed" class="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
        Dynamic App
      </h1>
      <button @click="isCollapsed = !isCollapsed" class="p-1 hover:bg-gray-800 rounded">
        <component :is="isCollapsed ? 'ChevronRight' : 'ChevronLeft'" class="w-5 h-5" />
      </button>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 overflow-y-auto px-4 space-y-2">
      <div v-if="menuStore.isLoading" class="flex justify-center py-10">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>

      <draggable 
        v-else
        v-model="menuItems" 
        item-key="id"
        handle=".drag-handle"
        :disabled="!menuStore.isEditMode"
        @change="handleReorder"
        class="space-y-1"
      >
        <template #item="{ element }">
          <div 
            class="group relative flex items-center p-3 rounded-lg transition-colors hover:bg-gray-800"
            :class="{'opacity-50': !element.is_active}"
          >
            <!-- Drag Handle -->
            <div v-if="menuStore.isEditMode" class="drag-handle cursor-move mr-2 text-gray-500 hover:text-white">
              <GripVertical class="w-4 h-4" />
            </div>

            <!-- Icon (Lucide or Image) -->
            <div class="flex-shrink-0 mr-3">
              <img v-if="element.icon.startsWith('http')" :src="element.icon" class="w-5 h-5 object-contain" />
              <component v-else :is="element.icon" class="w-5 h-5 text-blue-400" />
            </div>

            <!-- Label -->
            <div v-if="!isCollapsed" class="flex-1">
              <input 
                v-if="menuStore.isEditMode"
                v-model="element.label"
                class="bg-transparent border-b border-gray-700 focus:outline-none focus:border-blue-500 w-full"
                @blur="updateMenu(element)"
              />
              <NuxtLink v-else :to="element.path" class="block truncate">
                {{ element.label }}
              </NuxtLink>
            </div>

            <!-- Edit Actions -->
            <div v-if="menuStore.isEditMode && !isCollapsed" class="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button @click="deleteMenu(element.id)" class="p-1 text-red-400 hover:bg-red-400/20 rounded">
                <Trash2 class="w-4 h-4" />
              </button>
            </div>
          </div>
        </template>
      </draggable>

      <!-- Add New (Only in Edit Mode) -->
      <div v-if="menuStore.isEditMode && !isCollapsed" class="mt-4 pt-4 border-t border-gray-800 text-center">
        <button 
          @click="showAddForm = true"
          class="w-full py-2 px-4 bg-blue-600 hover:bg-blue-700 rounded-lg flex items-center justify-center space-x-2 transition-colors"
        >
          <Plus class="w-4 h-4" />
          <span>Tambah Menu</span>
        </button>
      </div>
    </nav>

    <!-- Footer / Admin Toggle -->
    <div class="p-4 border-t border-gray-800">
      <button 
        @click="menuStore.isEditMode = !menuStore.isEditMode"
        class="w-full py-2 px-4 rounded-lg flex items-center justify-center space-x-2 transition-all"
        :class="menuStore.isEditMode ? 'bg-green-600/20 text-green-400 border border-green-600/50' : 'bg-gray-800 hover:bg-gray-700'"
      >
        <component :is="menuStore.isEditMode ? 'Check' : 'Lock'" class="w-4 h-4" />
        <span v-if="!isCollapsed">{{ menuStore.isEditMode ? 'Save Layout' : 'Edit Layout' }}</span>
      </button>
    </div>

    <!-- Add Menu Modal -->
    <div v-if="showAddForm" class="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div class="bg-gray-900 border border-gray-800 p-6 rounded-xl w-80 shadow-2xl">
        <h3 class="text-lg font-bold mb-4">Tambah Menu Baru</h3>
        <div class="space-y-4">
          <div>
            <label class="block text-xs text-gray-400 mb-1">Label</label>
            <input v-model="newMenu.label" class="w-full bg-gray-800 rounded p-2 focus:ring-1 ring-blue-500 outline-none" placeholder="Contoh: Projects" />
          </div>
          <div class="flex items-center space-x-2">
            <div class="flex-1">
              <label class="block text-xs text-gray-400 mb-1">Icon</label>
              <select v-model="newMenu.icon" class="w-full bg-gray-800 rounded p-2 focus:ring-1 ring-blue-500 outline-none text-sm">
                <option value="LayoutDashboard">Dashboard</option>
                <option value="Users">Users</option>
                <option value="Settings">Settings</option>
                <option value="Terminal">Terminal</option>
                <option value="Activity">Activity</option>
                <option value="Box">Box</option>
                <option value="Circle">Circle</option>
              </select>
            </div>
            <div class="pt-5">
              <label class="cursor-pointer bg-gray-800 hover:bg-gray-700 p-2 rounded block" title="Upload Custom Icon">
                <Upload class="w-5 h-5 text-gray-400" />
                <input type="file" class="hidden" accept="image/*" @change="handleIconUpload" />
              </label>
            </div>
          </div>
          <!-- Preview -->
          <div v-if="newMenu.icon.startsWith('http')" class="mt-2 flex items-center space-x-2">
            <span class="text-xs text-gray-400">Preview:</span>
            <img :src="newMenu.icon" class="w-6 h-6 object-contain" />
          </div>
        </div>
        <div class="flex justify-end space-x-2 mt-6">
          <button @click="showAddForm = false" class="px-4 py-2 hover:bg-gray-800 rounded">Batal</button>
          <button @click="addNewMenu" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded">Simpan</button>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup>
import draggable from 'vuedraggable'
import { 
  LayoutDashboard, 
  Users, 
  Settings, 
  Plus, 
  Trash2, 
  GripVertical, 
  Lock, 
  Check, 
  ChevronLeft, 
  ChevronRight,
  Terminal,
  Activity,
  Box,
  Circle,
  Upload
} from 'lucide-vue-next'

const menuStore = useMenuStore()
const isCollapsed = ref(false)
const showAddForm = ref(false)
const newMenu = ref({ label: '', path: '', icon: 'Circle' })

// Dynamic local model for draggable
const menuItems = computed({
  get: () => menuStore.items,
  set: (val) => menuStore.items = val
})

onMounted(() => {
  menuStore.fetchMenus()
  const cleanUp = menuStore.subscribeToChanges()
  onUnmounted(cleanUp)
})

const handleReorder = () => {
  menuStore.reorderMenus(menuItems.value)
}

const handleIconUpload = async (event) => {
  const file = event.target.files[0]
  if (file) {
    const url = await menuStore.uploadIcon(file)
    if (url) {
      newMenu.value.icon = url
    }
  }
}

const addNewMenu = async () => {
  if (newMenu.value.label) {
    await menuStore.addMenu(newMenu.value.label, newMenu.value.icon)
    showAddForm.value = false
    newMenu.value = { label: '', path: '', icon: 'Circle' }
  }
}

const updateMenu = (element) => {
  menuStore.updateMenu(element.id, { label: element.label })
}

const deleteMenu = (id) => {
  if (confirm('Hapus menu ini?')) {
    menuStore.deleteMenu(id)
  }
}

// Map icons for template component:is
// In a real app, you'd want a more robust way to handle this, 
// possibly by globally registering or using a map.
defineOptions({
  components: {
    LayoutDashboard, Users, Settings, Plus, Trash2, GripVertical, Lock, Check, ChevronLeft, ChevronRight, Terminal, Activity, Box, Circle, Upload
  }
})
</script>
