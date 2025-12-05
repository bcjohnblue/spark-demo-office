<template>
  <div ref="containerRef" class="spark-viewer">
    <div v-if="loading" class="loading">
      <p>載入中...</p>
    </div>
    <div v-if="error" class="error">
      <p>{{ error }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import * as THREE from 'three';
import { SplatMesh, SparkControls } from '@sparkjsdev/spark';

const containerRef = ref(null);
const loading = ref(true);
const error = ref(null);

let scene = null;
let camera = null;
let renderer = null;
let splatMesh = null;
let animationId = null;
let controls = null;

const initThreeJS = () => {
  if (!containerRef.value) return;

  // 創建場景
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1a1a1a);

  // 創建相機
  camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  // camera.position.set(3, -3, 5);

  // 創建渲染器
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  containerRef.value.appendChild(renderer.domElement);

  // 添加環境光
  // const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  // scene.add(ambientLight);

  // 添加方向光
  // const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  // directionalLight.position.set(5, 5, 5);
  // scene.add(directionalLight);

  // 初始化控制
  controls = new SparkControls({ canvas: renderer.domElement });
};

const loadSplat = async () => {
  try {
    loading.value = true;
    error.value = null;

    const splatURL = '/office_low.spz';

    splatMesh = new SplatMesh({
      url: splatURL,
      fileType: 'spz'
    });
    splatMesh.quaternion.set(1, 0, 0, 0);
    console.log(splatMesh);
    scene.add(splatMesh);

    loading.value = false;
  } catch (err) {
    console.error('載入 splat 失敗:', err);
    error.value = '載入 3D 模型失敗，請檢查網路連線';
    loading.value = false;
  }
};

const animate = () => {
  animationId = requestAnimationFrame(animate);

  // if (splatMesh) {
  //   splatMesh.rotation.y += 0.01
  // }

  if (controls && camera) {
    controls.update(camera);
  }

  if (renderer && scene && camera) {
    renderer.render(scene, camera);
  }
};

const handleResize = () => {
  if (!camera || !renderer) return;

  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
};

onMounted(async () => {
  initThreeJS();
  await loadSplat();
  animate();

  window.addEventListener('resize', handleResize);
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);

  if (animationId) {
    cancelAnimationFrame(animationId);
  }

  if (splatMesh) {
    scene?.remove(splatMesh);
    splatMesh.dispose?.();
  }

  if (renderer) {
    renderer.dispose();
    containerRef.value?.removeChild(renderer.domElement);
  }
});
</script>

<style scoped>
.spark-viewer {
  width: 100%;
  height: 100%;
  position: relative;
}

.loading,
.error {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 100;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 20px 40px;
  border-radius: 8px;
  font-size: 18px;
}

.error {
  background: rgba(200, 0, 0, 0.8);
}
</style>
