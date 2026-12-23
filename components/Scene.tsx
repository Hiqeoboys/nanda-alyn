'use client'

import { Canvas, useFrame, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { projek } from '@/data/projek'
import { cover, geo, wrap, zoom } from '@/lib/geo'
import { S, portrait, sambungGpu, setMode, wake } from '@/lib/stage'

const N = projek.length

// Bidang datar ditekuk di vertex shader menjadi busur silinder. uK = 0 berarti datar.
const VERT = /* glsl */ `
  uniform vec2 uUkuran;
  uniform float uGeser, uK, uBuka;
  varying vec2 vUv;
  void main() {
    vUv = vec2(position.x + .5, .5 - position.y * uBuka);
    float s = position.x * uUkuran.x + uGeser;
    float a = s * uK;
    float setengah = sin(a * .5);
    vec3 p = vec3(uK > 1e-4 ? sin(a) / uK : s, position.y * uUkuran.y * uBuka, -1.);
    if (uK > 1e-4) p.z += 2. * setengah * setengah / uK;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }`

// Warna diteruskan apa adanya, tanpa konversi, supaya identik dengan <img>.
const FRAG = /* glsl */ `
  uniform sampler2D uFoto;
  uniform vec4 uCrop;
  uniform float uSiap;
  varying vec2 vUv;
  void main() {
    gl_FragColor = vec4(mix(vec3(.914, .914, .906), texture2D(uFoto, uCrop.xy + vUv * uCrop.zw).rgb, uSiap), 1.);
  }`

const bahan = () =>
  new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: THREE.DoubleSide,
    depthTest: false,
    uniforms: {
      uFoto: { value: null },
      uCrop: { value: new THREE.Vector4(0, 0, 1, 1) },
      uSiap: { value: 0 },
      uUkuran: { value: new THREE.Vector2() },
      uGeser: { value: 0 },
      uK: { value: 0 },
      uBuka: { value: 1 },
    },
  })

function Isi({ svh }: { svh: () => number }) {
  const { gl, size, advance } = useThree()
  const panel = useRef<(THREE.Mesh | null)[]>([])
  const [bidang, mPanel, tekstur] = useMemo(
    () => [
      new THREE.PlaneGeometry(1, 1, 128, 1),
      projek.map(bahan),
      new Map<ImageBitmap, THREE.Texture>(),
    ],
    [],
  )

  const ambil = (b: ImageBitmap) => {
    let t = tekstur.get(b)
    if (!t) {
      t = new THREE.Texture(b)
      t.flipY = false
      t.minFilter = THREE.LinearMipmapLinearFilter
      t.anisotropy = 8
      t.needsUpdate = true
      tekstur.set(b, t)
    }
    return t
  }

  useEffect(() => {
    sambungGpu({
      upload: (b) => gl.initTexture(ambil(b)),
      drop: (b) => {
        tekstur.get(b)?.dispose()
        tekstur.delete(b)
      },
    })
    // Kanvas hanya digambar saat ada yang berubah, setelah GSAP selesai menghitung frame ini.
    const gambar = () => {
      if (!S.dirty) return
      S.dirty = false
      advance(performance.now())
    }
    gsap.ticker.add(gambar)
    const hilang = () => setMode('datar')
    gl.domElement.addEventListener('webglcontextlost', hilang)
    wake()
    return () => {
      gsap.ticker.remove(gambar)
      gl.domElement.removeEventListener('webglcontextlost', hilang)
      S.gpu = null
      tekstur.forEach((t) => t.dispose())
      bidang.dispose()
      mPanel.forEach((m) => m.dispose())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Mengubah ukuran mengosongkan kanvas, jadi gambar ulang sebelum browser sempat menampilkannya.
  useLayoutEffect(() => {
    S.w = size.width
    S.full = size.height
    S.h = svh()
    advance(performance.now())
  }, [size, svh, advance])

  useFrame(({ camera }) => {
    const g = geo(S.w, S.h, portrait())
    const cam = camera as THREE.PerspectiveCamera
    cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(S.h / S.w))
    cam.aspect = S.w / S.h
    cam.near = 0.01
    cam.position.set(0, 0, g.d0 - 1)
    cam.rotation.set(0, 0, 0)
    // Kanvas setinggi 100lvh, panggungnya 100svh teratas.
    cam.setViewOffset(S.w, S.h, 0, 0, S.w, S.full)

    const rasio = g.W / g.h

    mPanel.forEach((m, i) => {
      const mesh = panel.current[i]
      if (!mesh) return
      const off = wrap(i - S.pos, N)
      mesh.visible = Math.abs(off) < 1.3 && S.open > 0
      if (!mesh.visible) return
      const u = m.uniforms
      const shot = S.shots[i]
      u.uUkuran.value.set(g.W, g.h)
      u.uGeser.value = off * (g.W + g.gap)
      u.uK.value = g.k
      u.uBuka.value = S.open
      u.uSiap.value = shot ? S.siap[i] : 0
      u.uFoto.value = shot && ambil(shot.bitmap)
      if (!shot) return
      const [x, y, w, h] = zoom(cover(shot.ratio, shot.fokus, rasio), S.zoom[i])
      // Portrait: isi foto bergerak lebih lambat daripada bingkainya.
      u.uCrop.value.set(g.k ? x : x + off * 0.3 * w, y, w, h)
    })
  })

  return (
    <>
      {mPanel.map((m, i) => (
        <mesh key={i} ref={(el) => void (panel.current[i] = el)} geometry={bidang} material={m} frustumCulled={false} />
      ))}
    </>
  )
}

export default function Scene({ svh }: { svh: () => number }) {
  return (
    <Canvas flat linear frameloop="never" dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
      <Isi svh={svh} />
    </Canvas>
  )
}
