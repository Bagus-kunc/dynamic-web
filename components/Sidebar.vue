<template>
  <aside 
    class="flex flex-col h-screen transition-all duration-700 border-r relative overflow-hidden"
    :class="[
      isCollapsed ? 'w-20' : 'w-64',
      appStore.isEditMode ? 'paper-container' : 'bg-gray-900 border-gray-800 text-white'
    ]"
    :style="{
      backgroundColor: !appStore.isEditMode ? appStore.theme.sidebarBg : '',
      color: !appStore.isEditMode ? appStore.theme.sidebarText : '',
      borderColor: !appStore.isEditMode ? 'rgba(0,0,0,0.1)' : ''
    }"
  >
    <!-- Paper grain overlay -->
    <div 
      v-if="appStore.isEditMode"
      class="absolute inset-0 pointer-events-none opacity-20 paper-texture"
    ></div>

    <!-- Header -->
    <div class="p-6 flex items-center justify-between">
      <h1 v-if="!isCollapsed" class="text-xl font-bold transition-all duration-300"
          :style="{ color: !appStore.isEditMode ? appStore.theme.sidebarText : '' }"
          :class="appStore.isEditMode ? 'text-gray-800' : 'bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent'">
        {{ appStore.isEditMode ? 'Sketchbook' : 'Dynamic App' }}
      </h1>
      <button @click="isCollapsed = !isCollapsed" class="p-1 rounded transition-colors"
              :class="appStore.isEditMode ? 'hover:bg-gray-200 text-gray-800' : 'hover:bg-gray-800'">
        <component :is="isCollapsed ? 'ChevronRight' : 'ChevronLeft'" class="w-5 h-5" />
      </button>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 overflow-y-auto px-4 space-y-2">
      <div v-if="menuStore.isLoading" class="flex justify-center py-10">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2"
             :class="appStore.isEditMode ? 'border-gray-800' : 'border-blue-500'"></div>
      </div>

      <draggable 
        v-else
        v-model="menuItems" 
        item-key="id"
        handle=".drag-handle"
        :disabled="!appStore.isEditMode"
        @change="handleReorder"
        class="space-y-1"
      >
        <template #item="{ element }">
          <div
            class="flex items-center p-3 rounded-2xl transition-all duration-300 group cursor-pointer hover:bg-[var(--hv-bg)] hover:text-[var(--hv-text)]"
            :class="[
              { 'justify-center': isCollapsed },
              isActive(element.path) ? 'shadow-lg scale-105' : 'opacity-70 hover:opacity-100'
            ]"
            :style="isActive(element.path) 
              ? (appStore.isEditMode ? { backgroundColor: 'rgba(0,0,0,0.05)' } : { backgroundColor: element.text_color || appStore.theme.sidebarText, color: element.bg_color || appStore.theme.sidebarBg }) 
              : { 
                  '--hv-bg': appStore.isEditMode ? 'rgba(0,0,0,0.05)' : (element.text_color || appStore.theme.sidebarText),
                  '--hv-text': appStore.isEditMode ? '' : (element.bg_color || appStore.theme.sidebarBg),
                  'background-color': !appStore.isEditMode ? (element.bg_color || '') : '',
                  'color': !appStore.isEditMode ? (element.text_color || '') : ''
                }"
          >
            <div v-if="appStore.isEditMode" class="drag-handle cursor-move mr-2 text-gray-400 hover:text-gray-800">
              <GripVertical class="w-4 h-4" />
            </div>

            <!-- Icon (Lucide or Image) -->
            <div class="flex-shrink-0 mr-3 relative flex items-center group-hover:text-inherit">
              <img v-if="element.icon?.startsWith('http')" :src="element.icon" class="w-5 h-5 object-contain" />
              <component v-else :is="element.icon || 'Circle'" class="w-5 h-5 transition-transform duration-300 group-hover:scale-110" 
                         :class="appStore.isEditMode ? 'text-gray-600' : 'text-inherit'"
                         :style="{ color: 'inherit' }" />
            </div>

            <!-- Label -->
            <div v-if="!isCollapsed" class="flex-1">
              <input 
                v-if="appStore.isEditMode"
                v-model="element.label"
                class="bg-transparent border-b border-gray-300 focus:outline-none focus:border-gray-800 w-full text-gray-800"
                @blur="updateMenu(element)"
              />
              <NuxtLink v-else :to="element.path" class="block truncate">
                {{ element.label }}
              </NuxtLink>
            </div>

            <!-- Edit Actions -->
            <div v-if="appStore.isEditMode && !isCollapsed" class="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <input type="color" v-model="element.bg_color" @change="updateMenu(element)" class="w-4 h-4 rounded-full border-none p-0 cursor-pointer bg-transparent" title="Bg Color" />
              <input type="color" v-model="element.text_color" @change="updateMenu(element)" class="w-4 h-4 rounded-full border-none p-0 cursor-pointer bg-transparent" title="Text Color" />
              <button @click="deleteMenu(element.id)" class="p-1 text-red-400 hover:bg-red-400/20 rounded-lg">
                <Trash2 class="w-4 h-4" />
              </button>
            </div>
          </div>
        </template>
      </draggable>

      <!-- Add New (Only in Edit Mode) -->
      <div v-if="appStore.isEditMode && !isCollapsed" class="mt-4 pt-4 border-t border-gray-200 text-center">
        <button 
          @click="showAddForm = true"
          class="w-full py-2 px-4 bg-gray-800 text-white hover:bg-black rounded-xl flex items-center justify-center space-x-2 transition-all shadow-md"
        >
          <Plus class="w-4 h-4" />
          <span>Tambah Menu</span>
        </button>
      </div>
      <!-- Theme Customization (Only in Edit Mode) -->
      <div v-if="appStore.isEditMode && !isCollapsed" class="mt-8 px-2 space-y-4">
        <div class="text-[10px] font-bold uppercase tracking-[0.2em] opacity-40 mb-2">Theme Settings</div>
        
        <div class="grid grid-cols-2 gap-3 pb-6 border-b border-black/5">
          <div class="space-y-1">
            <label class="text-[9px] font-semibold opacity-60">Sidebar Bg</label>
            <div class="flex items-center space-x-2">
              <input type="color" v-model="appStore.theme.sidebarBg" @change="appStore.saveTheme()" class="w-6 h-6 rounded cursor-pointer border-none bg-transparent" />
              <span class="text-[8px] font-mono opacity-40 uppercase">{{ appStore.theme.sidebarBg }}</span>
            </div>
          </div>
          <div class="space-y-1">
            <label class="text-[9px] font-semibold opacity-60">Sidebar Text</label>
            <div class="flex items-center space-x-2">
              <input type="color" v-model="appStore.theme.sidebarText" @change="appStore.saveTheme()" class="w-6 h-6 rounded cursor-pointer border-none bg-transparent" />
              <span class="text-[8px] font-mono opacity-40 uppercase">{{ appStore.theme.sidebarText }}</span>
            </div>
          </div>
          <div class="space-y-1">
            <label class="text-[9px] font-semibold opacity-60">Canvas Bg</label>
            <div class="flex items-center space-x-2">
              <input type="color" v-model="appStore.theme.canvasBg" @change="appStore.saveTheme()" class="w-6 h-6 rounded cursor-pointer border-none bg-transparent" />
              <span class="text-[8px] font-mono opacity-40 uppercase">{{ appStore.theme.canvasBg }}</span>
            </div>
          </div>
          <div class="space-y-1">
            <label class="text-[9px] font-semibold opacity-60">Canvas Text</label>
            <div class="flex items-center space-x-2">
              <input type="color" v-model="appStore.theme.canvasText" @change="appStore.saveTheme()" class="w-6 h-6 rounded cursor-pointer border-none bg-transparent" />
              <span class="text-[8px] font-mono opacity-40 uppercase">{{ appStore.theme.canvasText }}</span>
            </div>
          </div>
          <div class="space-y-1">
            <label class="text-[9px] font-semibold opacity-60">Ink / Stroke</label>
            <div class="flex items-center space-x-2">
              <input type="color" v-model="appStore.theme.strokeColor" @change="appStore.saveTheme()" class="w-6 h-6 rounded cursor-pointer border-none bg-transparent" />
              <span class="text-[8px] font-mono opacity-40 uppercase">{{ appStore.theme.strokeColor }}</span>
            </div>
          </div>
          <div class="space-y-1 col-span-2 mt-2 pt-2 border-t border-gray-200">
            <label class="text-[9px] font-bold uppercase tracking-tight opacity-40">Current Page Layout</label>
            <div v-if="pageStore.currentLayout" class="grid grid-cols-2 gap-2 mt-1">
              <div class="space-y-1">
                <label class="text-[8px] opacity-60">Page Bg</label>
                <input type="color" v-model="pageStore.currentLayout.bg_color" @change="pageStore.saveLayout(pageStore.currentLayout.id, { bg_color: pageStore.currentLayout.bg_color })" class="w-full h-6 rounded border-none bg-transparent p-0" />
              </div>
              <div class="space-y-1">
                <label class="text-[8px] opacity-60">Page Text</label>
                <input type="color" v-model="pageStore.currentLayout.text_color" @change="pageStore.saveLayout(pageStore.currentLayout.id, { text_color: pageStore.currentLayout.text_color })" class="w-full h-6 rounded border-none bg-transparent p-0" />
              </div>
            </div>
            <div v-else class="text-[8px] opacity-40 italic mt-1">No custom layout for this path.</div>
          </div>
        </div>
      </div>
    </nav>

    <!-- Footer / Admin Toggle -->
    <div class="p-4 border-t" :class="appStore.isEditMode ? 'border-gray-200' : 'border-gray-800'">
      <div v-if="appStore.isEditMode" class="flex items-center space-x-2">
        <button 
          @click="appStore.cancelEdit"
          class="flex-1 py-3 px-2 rounded-xl flex items-center justify-center space-x-1 transition-all text-xs font-bold text-red-500 bg-red-50/50 hover:bg-red-50 border border-red-200/50 active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>
          <span v-if="!isCollapsed">Cancel</span>
        </button>
        
        <button 
          @click="appStore.finishEdit"
          class="flex-[2] py-3 px-4 rounded-xl flex items-center justify-center space-x-2 transition-all duration-300 font-bold bg-green-600/10 text-green-700 border border-green-600/30 hover:bg-green-600/20 active:scale-95"
        >
          <component is="Check" class="w-4 h-4" />
          <span v-if="!isCollapsed">Finish</span>
        </button>
      </div>

      <button 
        v-else
        @click="appStore.startEdit"
        class="w-full py-3 px-4 rounded-2xl flex items-center justify-center space-x-3 transition-all duration-500 font-bold bg-gray-800 hover:bg-gray-700 text-white active:scale-95"
      >
        <component is="Lock" class="w-4 h-4" />
        <span v-if="!isCollapsed">Customize App</span>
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
  Upload,
  Palette
} from 'lucide-vue-next'

const pageStore = usePageStore()

const menuStore = useMenuStore()
const appStore = useAppStore()
const route = useRoute()
const isActive = (path) => route.path === path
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
  appStore.fetchTheme()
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
  menuStore.updateMenu(element.id, { 
    label: element.label,
    bg_color: element.bg_color,
    text_color: element.text_color
  })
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
