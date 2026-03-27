<template>
  <div
    class="flex h-screen transition-all duration-700 overflow-hidden"
    :class="[
      appStore.isEditMode ? 'paper-container' : '',
      (appStore.isEditMode && isMouseDown) ? 'is-pencil' : ''
    ]"
    :style="{
      '--custom-bg': !appStore.isEditMode ? (pageStore.currentLayout?.bg_color || appStore.theme.canvasBg) : 'var(--paper-bg)',
      '--custom-text': !appStore.isEditMode ? (pageStore.currentLayout?.text_color || appStore.theme.canvasText) : 'var(--ink-color)',
      backgroundColor: 'var(--custom-bg)',
      color: 'var(--custom-text)'
    }"
    @mousedown="appStore.isEditMode && handleMouseDown($event)"
    @mouseup="appStore.isEditMode && handleMouseUp()"
    @mouseleave="appStore.isEditMode && handleMouseUp()"
    @mousemove="appStore.isEditMode && handleMouseMove($event)"
  >
    <Sidebar class="z-10" />
    <main class="flex-1 overflow-y-auto relative paper-content">
      <!-- Paper grain overlay -->
      <div 
        v-if="appStore.isEditMode"
        class="absolute inset-0 pointer-events-none opacity-20 paper-texture"
      ></div>

      <!-- Drawing Canvas -->
      <canvas
        v-show="appStore.isEditMode || appStore.shapes.length > 0"
        ref="drawingCanvas"
        class="absolute inset-0 pointer-events-none z-20"
      ></canvas>

      <!-- Delete Icons Overlay -->
      <div v-show="appStore.isEditMode" class="absolute inset-0 pointer-events-none z-30">
        <template v-for="(shape, index) in appStore.shapes" :key="index">
          <button 
            @click.stop="deleteShape(index)"
            @mousedown.stop
            class="absolute w-6 h-6 flex items-center justify-center bg-white/80 hover:bg-white text-gray-500 hover:text-red-500 rounded-full shadow-sm border border-gray-200 pointer-events-auto transition-all transform hover:scale-110 -translate-x-1/2 -translate-y-1/2"
            :style="{ left: shape.deletePos.x + 'px', top: shape.deletePos.y + 'px' }"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </template>
      </div>

      <!-- Clear Button -->
      <button
        v-if="appStore.isEditMode"
        @click="clearCanvas"
        class="fixed bottom-4 right-4 z-30 px-6 py-3 bg-[#2c2c2c] text-[#fdfaf3] rounded-xl text-xs font-bold uppercase tracking-widest backdrop-blur-sm border border-[#d9d4c7]/20 transition-all hover:scale-105 active:scale-95 shadow-xl"
        title="Clear Paper"
      >
        Clear Paper
      </button>

      <div class="p-8 relative z-10">
        <slot />
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useAppStore } from '~/stores/app'

const appStore = useAppStore()
const isMouseDown = ref(false)
const drawingCanvas = ref(null)
let ctx = null
let currentStroke = []
const originalShapes = ref([])

// Backup/Restore Logic
watch(() => appStore.isEditMode, (newVal, oldVal) => {
  if (newVal === true) {
    // Entering Edit Mode - Take Backup
    originalShapes.value = JSON.parse(JSON.stringify(appStore.shapes))
  } else if (newVal === false && appStore.lastAction === 'cancel') {
    // User Cancelled - Restore Backup
    appStore.shapes = originalShapes.value
    redraw()
  }
})

// Theme Stroke Color Watch
watch(() => appStore.theme.strokeColor, () => {
  redraw()
})

const handleMouseDown = (e) => {
  isMouseDown.value = true
  const rect = drawingCanvas.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  
  currentStroke = [{ x, y }]
  
  if (ctx) {
    ctx.beginPath()
    ctx.moveTo(x, y)
  }
}

const handleMouseUp = () => {
  if (!isMouseDown.value) return
  isMouseDown.value = false
  
  if (currentStroke.length > 2) {
    const recognizedShape = recognizeShape(currentStroke)
    // Only persist if it's a recognized shape (not a plain 'stroke')
    if (recognizedShape.type !== 'stroke') {
      appStore.shapes.push(recognizedShape)
    }
    redraw()
  }
  
  currentStroke = []
}

const handleMouseMove = (e) => {
  if (!isMouseDown.value || !ctx) return
  
  const rect = drawingCanvas.value.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  
  currentStroke.push({ x, y })
  
  ctx.lineTo(x, y)
  ctx.stroke()
}

const recognizeShape = (points) => {
  if (points.length < 10) return { type: 'stroke', points: [...points] }
  
  const start = points[0]
  const end = points[points.length - 1]
  const dist = Math.hypot(start.x - end.x, start.y - end.y)
  
  // Increase closing threshold for better UX
  if (dist < 80) {
    const vertices = simplifyPath(points, 10)
    
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    points.forEach(p => {
      minX = Math.min(minX, p.x); minY = Math.min(minY, p.y)
      maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y)
    })
    const w = maxX - minX
    const h = maxY - minY
    const bbArea = w * h
    
    if (bbArea < 400) return { type: 'stroke', points: [...points] }

    // Calculate area using Shoelace formula
    let area = 0
    for (let i = 0; i < vertices.length - 1; i++) {
      area += (vertices[i].x * vertices[i+1].y) - (vertices[i+1].x * vertices[i].y)
    }
    area = Math.abs(area) * 0.5
    
    const fillRatio = area / bbArea

    // 1. Triangle check (distinctly low fill ratio)
    if (fillRatio > 0.35 && fillRatio < 0.62) {
      const uniqueVertices = vertices.filter((p, i, self) => 
        i === 0 || Math.hypot(p.x - self[i-1].x, p.y - self[i-1].y) > 30
      ).slice(0, 3)
      if (uniqueVertices.length === 3) {
        return { type: 'triangle', points: uniqueVertices, deletePos: { x: maxX, y: minY } }
      }
    }

    // 2. Circle/Ellipse check (medium fill ratio ~0.78)
    if (fillRatio >= 0.62 && fillRatio < 0.82) {
      return { type: 'circle', x: minX + w/2, y: minY + h/2, rx: w/2, ry: h/2, deletePos: { x: maxX, y: minY } }
    }

    // 3. Rectangle check (high fill ratio ~1.0)
    if (fillRatio >= 0.82) {
      return { type: 'rect', x: minX, y: minY, w, h, deletePos: { x: maxX, y: minY } }
    }
  } else {
    // Check for straight lines
    const vertices = simplifyPath(points, 15)
    if (vertices.length <= 3) {
      const maxX = Math.max(vertices[0].x, vertices[vertices.length-1].x)
      const minY = Math.min(vertices[0].y, vertices[vertices.length-1].y)
      return { 
        type: 'line', 
        x1: vertices[0].x, y1: vertices[0].y, 
        x2: vertices[vertices.length-1].x, y2: vertices[vertices.length-1].y,
        deletePos: { x: maxX, y: minY }
      }
    }
  }
  
  return { type: 'stroke', points: [...points] }
}

const clearCanvas = () => {
  appStore.shapes = []
  redraw()
}

const deleteShape = (index) => {
  appStore.shapes.splice(index, 1)
  redraw()
}

const simplifyPath = (points, epsilon) => {
  if (points.length <= 2) return points
  
  let dmax = 0
  let index = 0
  const last = points.length - 1
  
  for (let i = 1; i < last; i++) {
    const d = distToSegment(points[i], points[0], points[last])
    if (d > dmax) {
      index = i
      dmax = d
    }
  }
  
  if (dmax > epsilon) {
    const res1 = simplifyPath(points.slice(0, index + 1), epsilon)
    const res2 = simplifyPath(points.slice(index), epsilon)
    return [...res1.slice(0, res1.length - 1), ...res2]
  } else {
    return [points[0], points[last]]
  }
}

const distToSegment = (p, p1, p2) => {
  const l2 = Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2)
  if (l2 === 0) return Math.hypot(p.x - p1.x, p.y - p1.y)
  let t = ((p.x - p1.x) * (p2.x - p1.x) + (p.y - p1.y) * (p2.y - p1.y)) / l2
  t = Math.max(0, Math.min(1, t))
  return Math.hypot(p.x - (p1.x + t * (p2.x - p1.x)), p.y - (p1.y + t * (p2.y - p1.y)))
}

const pageStore = usePageStore()

const redraw = () => {
  if (!ctx || !drawingCanvas.value) return
  ctx.clearRect(0, 0, drawingCanvas.value.width, drawingCanvas.value.height)
  
  appStore.shapes.forEach(shape => {
    ctx.strokeStyle = pageStore.currentLayout?.text_color || appStore.theme.strokeColor
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    // ... shadow stuff ...
    ctx.beginPath()
    if (shape.type === 'stroke') {
      ctx.moveTo(shape.points[0].x, shape.points[0].y)
      shape.points.forEach(p => ctx.lineTo(p.x, p.y))
      ctx.stroke()
    } else if (shape.type === 'rect') {
      ctx.strokeRect(shape.x, shape.y, shape.w, shape.h)
    } else if (shape.type === 'circle') {
      ctx.ellipse(shape.x, shape.y, shape.rx, shape.ry, 0, 0, Math.PI * 2)
      ctx.stroke()
    } else if (shape.type === 'triangle') {
      ctx.moveTo(shape.points[0].x, shape.points[0].y)
      ctx.lineTo(shape.points[1].x, shape.points[1].y)
      ctx.lineTo(shape.points[2].x, shape.points[2].y)
      ctx.closePath()
      ctx.stroke()
    } else if (shape.type === 'line') {
      ctx.moveTo(shape.x1, shape.y1)
      ctx.lineTo(shape.x2, shape.y2)
      ctx.stroke()
    }
  })
}

const resizeCanvas = () => {
  if (drawingCanvas.value) {
    const parent = drawingCanvas.value.parentElement
    drawingCanvas.value.width = parent.clientWidth
    drawingCanvas.value.height = parent.clientHeight
    setupContext()
    redraw()
  }
}

const setupContext = () => {
  if (drawingCanvas.value) {
    ctx = drawingCanvas.value.getContext('2d')
    ctx.strokeStyle = 'rgba(40, 40, 40, 0.4)' // Graphite look
    ctx.lineWidth = 1.8
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
  }
}

onMounted(async () => {
  await appStore.fetchSketches()
  ctx = drawingCanvas.value.getContext('2d')
  resizeCanvas()
  redraw()
  window.addEventListener('resize', resizeCanvas)
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeCanvas)
})
</script>

<style>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&family=Indie+Flower&display=swap');

:root {
  --paper-bg: #fdfaf3;
  --paper-grain: #d9d4c7;
  --ink-color: #2c2c2c;
  --accent-color: #4a5568;
}

body {
  font-family: 'Outfit', sans-serif;
  margin: 0;
  overflow: hidden;
  background-color: var(--paper-bg);
  color: var(--ink-color);
}

.paper-container {
  background-color: var(--paper-bg);
  color: var(--ink-color);
}

.paper-content {
  background-color: transparent;
}

.paper-texture {
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E");
}

/* Pencil Cursor Implementation */
.is-pencil {
  cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' style='fill: black;'><path d='M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z'/></svg>") 0 32, auto !important;
}

.is-pencil * {
  cursor: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' style='fill: black;'><path d='M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z'/></svg>") 0 32, auto !important;
  user-select: none; /* Prevent text selection while drawing */
}

/* Hand-drawn feel for headings */
h1, h2, h3 {
  font-family: 'Outfit', sans-serif;
  letter-spacing: -0.02em;
}

::selection {
  background-color: rgba(74, 85, 104, 0.2);
}

::-webkit-scrollbar {
  width: 8px;
}
::-webkit-scrollbar-track {
  background: var(--paper-bg);
}
::-webkit-scrollbar-thumb {
  background: var(--paper-grain);
  border-radius: 10px;
  border: 2px solid var(--paper-bg);
}
::-webkit-scrollbar-thumb:hover {
  background: var(--accent-color);
}
</style>

