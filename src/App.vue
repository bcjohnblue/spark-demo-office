<template>
  <div id="app">
    <nav class="navbar">
      <router-link to="/butterfly" class="nav-link">Butterfly</router-link>
      <router-link to="/reveal-effects" class="nav-link"
        >Reveal Effects</router-link
      >
      <router-link to="/office" class="nav-link">Office</router-link>
    </nav>
    <router-view />
  </div>
</template>

<script setup>
// Router view will load components automatically
</script>

<style scoped>
#app {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.navbar {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 10px;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.8);
  padding: 10px 20px;
  border-radius: 8px;
  backdrop-filter: blur(10px);
}

.nav-link {
  color: white;
  text-decoration: none;
  padding: 8px 16px;
  border-radius: 4px;
  transition: all 0.2s;
  font-size: 14px;
  font-weight: 500;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.1);
}

.nav-link.router-link-active {
  background: rgba(100, 150, 255, 0.8);
  color: white;
}

:deep(.spark-viewer) {
  width: 100%;
  height: 100%;
}
</style>
