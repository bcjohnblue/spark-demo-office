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
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { SplatMesh, SparkControls, dyno } from '@sparkjsdev/spark'
import { getAssetFileURL } from '../utils/getAssetUrl.js'
import GUI from 'lil-gui'

const containerRef = ref(null)
const loading = ref(true)
const error = ref(null)
const effectType = ref('Magic')

let scene = null
let camera = null
let renderer = null
let splatMesh = null
let animationId = null
let controls = null
let animateT = null
let baseTime = 0
let splatLoaded = false
let gui = null

// 相機軌道參數
let cameraAngle = 0
const cameraRadius = 3
const cameraHeight = 2
const rotationSpeed = 0.2

const initThreeJS = () => {
  if (!containerRef.value) return

  // 創建場景
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1a1a1a)

  // 創建相機 - 使用提升的視角
  camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  )
  camera.position.set(0, 2, 2.5)
  camera.lookAt(0, 0, 0)

  // 創建渲染器
  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(window.devicePixelRatio)
  containerRef.value.appendChild(renderer.domElement)

  // 初始化動畫時間變數
  animateT = dyno.dynoFloat(0)

  // 初始化控制
  controls = new SparkControls({ canvas: renderer.domElement })
}

/**
 * 根據選擇的效果載入和配置 splat mesh
 */
const loadSplatForEffect = async (effect) => {
  try {
    loading.value = true
    error.value = null

    // 清理現有的 splat mesh
    if (splatMesh) {
      scene.remove(splatMesh)
      splatMesh = null
    }

    // 根據效果配置 splat 檔案和位置
    let splatFileName, position
    if (effect === 'Magic') {
      splatFileName = 'primerib-tamos.spz'
      position = [0, 0, 0]
    } else if (effect === 'Spread') {
      splatFileName = 'valley.spz'
      position = [0, 1, 1]
    } else if (effect === 'Unroll') {
      splatFileName = 'burger-from-amboy.spz'
      position = [0, 0, 0]
    } else if (effect === 'Twister' || effect === 'Rain') {
      splatFileName = 'sutro.zip'
      position = [0, -1, 1]
    }

    // 載入並初始化新的 splat mesh
    const splatURL = await getAssetFileURL(splatFileName)
    splatMesh = new SplatMesh({ url: splatURL })
    splatMesh.quaternion.set(1, 0, 0, 0)
    splatMesh.position.set(position[0], position[1], position[2])

    // 為 Unroll 效果應用特殊縮放
    if (effect === 'Unroll') {
      splatMesh.scale.set(1.5, 1.5, 1.5)
    } else if (effect === 'Twister' || effect === 'Rain') {
      splatMesh.scale.set(0.8, 0.8, 0.8)
    }

    scene.add(splatMesh)

    // 等待資源載入並重置動畫時間
    splatLoaded = false
    await splatMesh.loaded
    splatLoaded = true
    baseTime = 0

    // 應用視覺效果到載入的 splat
    setupSplatModifier()

    loading.value = false
  } catch (err) {
    console.error('載入 splat 失敗:', err)
    error.value = '載入 3D 模型失敗，請檢查網路連線'
    loading.value = false
  }
}

/**
 * 配置視覺效果 shader
 */
const setupSplatModifier = () => {
  if (!splatMesh) return

  splatMesh.objectModifier = dyno.dynoBlock(
    { gsplat: dyno.Gsplat },
    { gsplat: dyno.Gsplat },
    ({ gsplat }) => {
      const d = new dyno.Dyno({
        inTypes: { gsplat: dyno.Gsplat, t: 'float', effectType: 'int' },
        outTypes: { gsplat: dyno.Gsplat },
        // GLSL 工具函數
        globals: () => [
          dyno.unindent(`
            // 偽隨機 hash 函數
            vec3 hash(vec3 p) {
              p = fract(p * 0.3183099 + 0.1);
              p *= 17.0;
              return fract(vec3(p.x * p.y * p.z, p.x + p.y * p.z, p.x * p.y + p.z));
            }

            // 3D Perlin 風格 noise 函數
            vec3 noise(vec3 p) {
              vec3 i = floor(p);
              vec3 f = fract(p);
              f = f * f * (3.0 - 2.0 * f);
              
              vec3 n000 = hash(i + vec3(0,0,0));
              vec3 n100 = hash(i + vec3(1,0,0));
              vec3 n010 = hash(i + vec3(0,1,0));
              vec3 n110 = hash(i + vec3(1,1,0));
              vec3 n001 = hash(i + vec3(0,0,1));
              vec3 n101 = hash(i + vec3(1,0,1));
              vec3 n011 = hash(i + vec3(0,1,1));
              vec3 n111 = hash(i + vec3(1,1,1));
              
              vec3 x0 = mix(n000, n100, f.x);
              vec3 x1 = mix(n010, n110, f.x);
              vec3 x2 = mix(n001, n101, f.x);
              vec3 x3 = mix(n011, n111, f.x);
              
              vec3 y0 = mix(x0, x1, f.y);
              vec3 y1 = mix(x2, x3, f.y);
              
              return mix(y0, y1, f.z);
            }

            // 2D 旋轉矩陣
            mat2 rot(float a) {
              float s=sin(a),c=cos(a);
              return mat2(c,-s,s,c);
            }

            // Twister 天氣效果
            vec4 twister(vec3 pos, vec3 scale, float t) {
              vec3 h = hash(pos);
              float s = smoothstep(0., 8., t*t*.1 - length(pos.xz)*2.+2.);
              if (length(scale) < .05) pos.y = mix(-10., pos.y, pow(s, 2.*h.x));
              pos.xz = mix(pos.xz*.5, pos.xz, pow(s, 2.*h.x));
              float rotationTime = t * (1.0 - s) * 0.2;
              pos.xz *= rot(rotationTime + pos.y*20.*(1.-s)*exp(-1.*length(pos.xz)));
              return vec4(pos, s*s*s*s);
            }

            // Rain 天氣效果
            vec4 rain(vec3 pos, vec3 scale, float t) {
              vec3 h = hash(pos);
              float s = pow(smoothstep(0., 5., t*t*.1 - length(pos.xz)*2. + 1.), .5 + h.x);
              float y = pos.y;
              pos.y = min(-10. + s*15., pos.y);
              pos.xz = mix(pos.xz*.3, pos.xz, s);
              pos.xz *= rot(t*.3);
              return vec4(pos, smoothstep(-10., y, pos.y));
            }
          `)
        ],
        // 主要效果 shader 邏輯
        statements: ({ inputs, outputs }) => dyno.unindentLines(`
          ${outputs.gsplat} = ${inputs.gsplat};
          float t = ${inputs.t};
          float s = smoothstep(0.,10.,t-4.5)*10.;
          vec3 scales = ${inputs.gsplat}.scales;
          vec3 localPos = ${inputs.gsplat}.center;
          float l = length(localPos.xz);
          
          if (${inputs.effectType} == 1) {
            // Magic Effect: 複雜的 twister 與 noise 和徑向揭示
            float border = abs(s-l-.5);
            localPos *= 1.-.2*exp(-20.*border);
            vec3 finalScales = mix(scales,vec3(0.002),smoothstep(s-.5,s,l+.5));
            ${outputs.gsplat}.center = localPos + .1*noise(localPos.xyz*2.+t*.5)*smoothstep(s-.5,s,l+.5);
            ${outputs.gsplat}.scales = finalScales;
            float at = atan(localPos.x,localPos.z)/3.1416;
            ${outputs.gsplat}.rgba *= step(at,t-3.1416);
            ${outputs.gsplat}.rgba += exp(-20.*border) + exp(-50.*abs(t-at-3.1416))*.5;
            
          } else if (${inputs.effectType} == 2) {
            // Spread Effect: 溫和的徑向出現與縮放
            float tt = t*t*.4+.5;
            localPos.xz *= min(1.,.3+max(0.,tt*.05));
            ${outputs.gsplat}.center = localPos;
            ${outputs.gsplat}.scales = max(mix(vec3(0.0),scales,min(tt-7.-l*2.5,1.)),mix(vec3(0.0),scales*.2,min(tt-1.-l*2.,1.)));
            ${outputs.gsplat}.rgba = mix(vec4(.3),${inputs.gsplat}.rgba,clamp(tt-l*2.5-3.,0.,1.));
            
          } else if (${inputs.effectType} == 3) {
            // Unroll Effect: 旋轉螺旋與垂直揭示
            localPos.xz *= rot((localPos.y*50.-20.)*exp(-t));
            ${outputs.gsplat}.center = localPos * (1.-exp(-t)*2.);
            ${outputs.gsplat}.scales = mix(vec3(0.002),scales,smoothstep(.3,.7,t+localPos.y-2.));
            ${outputs.gsplat}.rgba = ${inputs.gsplat}.rgba*step(0.,t*.5+localPos.y-.5);
          } else if (${inputs.effectType} == 4) {
            // Twister Effect: 旋轉天氣揭示
            vec4 effectResult = twister(localPos, scales, t);
            ${outputs.gsplat}.center = effectResult.xyz;
            ${outputs.gsplat}.scales = mix(vec3(.002), scales, pow(effectResult.w, 12.));
            float s = effectResult.w;
            // 也應用自旋（自轉）使每個 splat 繞自己的中心旋轉
            float spin = -t * 0.3 * (1.0 - s);
            vec4 spinQ = vec4(0.0, sin(spin*0.5), 0.0, cos(spin*0.5));
            ${outputs.gsplat}.quaternion = quatQuat(spinQ, ${inputs.gsplat}.quaternion);
          } else if (${inputs.effectType} == 5) {
            // Rain Effect: 下降條紋
            vec4 effectResult = rain(localPos, scales, t);
            ${outputs.gsplat}.center = effectResult.xyz;
            ${outputs.gsplat}.scales = mix(vec3(.005), scales, pow(effectResult.w, 30.));
            // 也應用自旋（自轉）使每個 splat 繞自己的中心旋轉
            float spin = -t*.3;
            vec4 spinQ = vec4(0.0, sin(spin*0.5), 0.0, cos(spin*0.5));
            ${outputs.gsplat}.quaternion = quatQuat(spinQ, ${inputs.gsplat}.quaternion);
          }
        `)
      })

      // 映射效果名稱到 shader 整數常數
      const effectTypeValue =
        effectType.value === 'Magic'
          ? 1
          : effectType.value === 'Spread'
          ? 2
          : effectType.value === 'Unroll'
          ? 3
          : effectType.value === 'Twister'
          ? 4
          : 5

      gsplat = d
        .apply({
          gsplat,
          t: animateT,
          effectType: dyno.dynoInt(effectTypeValue)
        })
        .gsplat

      return { gsplat }
    }
  )

  // 應用 shader 修改到 splat mesh
  splatMesh.updateGenerator()
}

const resetTime = () => {
  baseTime = 0
  if (animateT) {
    animateT.value = 0
  }
}

const animate = (time) => {
  animationId = requestAnimationFrame(animate)

  // 更新動畫時間
  if (splatLoaded) {
    baseTime += 1 / 60
    if (animateT) {
      animateT.value = baseTime
    }
  } else {
    if (animateT) {
      animateT.value = 0
    }
  }

  // 軌道相機（僅用於非天氣效果）
  cameraAngle += rotationSpeed * (1 / 60)
  if (effectType.value === 'Twister' || effectType.value === 'Rain') {
    cameraAngle = 0
  }
  camera.position.x = Math.cos(cameraAngle) * cameraRadius
  camera.position.z = Math.sin(cameraAngle) * cameraRadius
  camera.position.y = cameraHeight

  // 根據當前效果調整相機目標
  if (effectType.value === 'Spread') {
    camera.lookAt(0, 1, 0)
  } else {
    camera.lookAt(0, 0, 0)
  }

  // 更新 splat 渲染（如果可用）
  if (splatMesh) {
    splatMesh.updateVersion()
  }

  if (controls && camera) {
    controls.update(camera)
  }

  if (renderer && scene && camera) {
    renderer.render(scene, camera)
  }
}

const handleResize = () => {
  if (!camera || !renderer) return

  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
}

// 初始化 GUI
const initGUI = () => {
  // 效果參數對象
  const effectParams = {
    effect: 'Magic'
  }

  // 創建 GUI
  gui = new GUI()
  const effectFolder = gui.addFolder('Effects')

  // 效果選擇器下拉選單
  effectFolder
    .add(effectParams, 'effect', ['Magic', 'Spread', 'Unroll', 'Twister', 'Rain'])
    .name('Effect Type')
    .onChange(async (value) => {
      effectType.value = value
      await loadSplatForEffect(value)
    })

  // 動畫控制
  const guiControls = {
    resetTime: () => {
      resetTime()
    }
  }
  effectFolder.add(guiControls, 'resetTime').name('Reset Time')
  effectFolder.open()

  // 設置初始值
  effectType.value = effectParams.effect
}

onMounted(async () => {
  initThreeJS()
  initGUI()
  await loadSplatForEffect(effectType.value)
  animate()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)

  if (animationId) {
    cancelAnimationFrame(animationId)
  }

  if (gui) {
    gui.destroy()
    gui = null
  }

  if (splatMesh) {
    scene?.remove(splatMesh)
    splatMesh.dispose?.()
  }

  if (renderer) {
    renderer.dispose()
    containerRef.value?.removeChild(renderer.domElement)
  }
})
</script>

<style scoped>
.spark-viewer {
  width: 100%;
  height: 100%;
  position: relative;
}

.spark-viewer :deep(canvas) {
  touch-action: none;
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

