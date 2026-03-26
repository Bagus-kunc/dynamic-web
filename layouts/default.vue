<template>
  <div class="flex h-screen bg-black text-white selection:bg-blue-500/30">
    <Sidebar />
    <main class="flex-1 overflow-y-auto bg-gray-950">
      <div class="p-8">
        <slot />
      </div>
    </main>
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');

body {
  font-family: 'Outfit', sans-serif;
  margin: 0;
  overflow: hidden;
}

::-webkit-scrollbar {
  width: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: #1f2937;
  border-radius: 10px;
}
::-webkit-scrollbar-thumb:hover {
  background: #374151;
}
</style>
