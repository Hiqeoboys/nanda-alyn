'use client'

import { Canvas, useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { Foto } from '@/data/projek'
import { cover } from '@/lib/geo'
import { buatKain, type Tiup } from '@/lib/kain'
import { UKURAN, muat, saatTerbuka, setMode } from '@/lib/stage'

const KOLOM = 24
const BARIS = 36
const JARAK = 1600 // jarak kamera, piksel

const VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vN;
  void main() {
    vUv = uv;
    vN = normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }`

// Lipatan dibaca dari cahaya samping. Jahitan tepi mengikuti kain, bukan layar.
const FRAG = /* glsl */ `
  uniform sampler2D uFoto;
  uniform vec4 uCrop;
  uniform vec2 uUkuran;
  varying vec2 vUv;
  varying vec3 vN;
  void main() {
    vec3 n = normalize(vN);
    if (n.z < 0.) n = -n;
    float cahaya = dot(n, normalize(vec3(-.5, .32, .8)));
    vec3 c = texture2D(uFoto, uCrop.xy + vUv * uCrop.zw).rgb * clamp(1. + (cahaya - .8) * .9, .6, 1.12);
    vec2 px = vUv * uUkuran;
    vec2 tepi = min(px, uUkuran - px);
    float jarak = min(tepi.x, tepi.y);
    float lari = tepi.x < tepi.y ? px.y : px.x;
    float jahit = smoothstep(1.3, .5, abs(jarak - 9.)) * step(mod(lari, 13.), 8.);
    gl_FragColor = vec4(mix(c, vec3(.106, .11, .102), jahit * .5), 1.);
  }`

function Isi({ foto, tempat }: { foto: Foto; tempat: () => DOMRect }) {
  const { gl, size, camera, advance } = useThree()
  const bahan = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        side: THREE.DoubleSide,
        uniforms: { uFoto: { value: null }, uCrop: { value: new THREE.Vector4(0, 0, 1, 1) }, uUkuran: { value: new THREE.Vector2(1, 1) } },
      }),
    [],
  )
  const bentuk = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1, KOLOM, BARIS)
    const uv = g.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i))
    return g
  }, [])

  useEffect(() => () => (bahan.dispose(), bentuk.dispose()), [bahan, bentuk])

  useEffect(() => {
    let batal = false
    const kotak = tempat()
    const kanvas = gl.domElement
    const area = kanvas.closest('section')!

    const cam = camera as THREE.PerspectiveCamera
    cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(size.height / 2 / JARAK))
    cam.aspect = size.width / size.height
    cam.near = 100
    cam.far = 4000
    // Bidang z = 0 tepat satu piksel per satuan, dengan titik asal di sudut kiri atas tempat kain.
    cam.position.set(size.width / 2 - kotak.x, -(size.height / 2 - kotak.y), JARAK)
    cam.updateProjectionMatrix()

    const kain = buatKain(KOLOM, BARIS, kotak.width, kotak.height)
    bahan.uniforms.uUkuran.value.set(kotak.width, kotak.height)
    const letak = bentuk.attributes.position as THREE.BufferAttribute
    letak.setUsage(THREE.DynamicDrawUsage)

    let tekstur: THREE.Texture | null = null
    let tampak = true
    let mulai = Infinity
    let tiup: Tiup | null = null
    let akhir = { x: 0, y: 0, t: 0 }
    let scroll = window.scrollY
    let guncang = 0

    Promise.all([muat(foto, UKURAN.potret), saatTerbuka()]).then(
      ([{ bitmap, ratio }]) => {
        if (batal) return
        tekstur = new THREE.Texture(bitmap)
        tekstur.flipY = false
        tekstur.minFilter = THREE.LinearMipmapLinearFilter
        tekstur.anisotropy = 8
        tekstur.needsUpdate = true
        bahan.uniforms.uFoto.value = tekstur
        bahan.uniforms.uCrop.value.set(...cover(ratio, foto.fokus, kotak.width / kotak.height))
        mulai = performance.now() + 350 // benang sampai di jepit lebih dulu
      },
      () => setMode('datar'),
    )

    const gerak = (e: PointerEvent) => {
      const r = kanvas.getBoundingClientRect()
      const x = e.clientX - r.x - kotak.x
      const y = -(e.clientY - r.y - kotak.y)
      const dt = (e.timeStamp - akhir.t) / 1000
      if (dt > 0 && dt < 0.12) {
        const batas = gsap.utils.clamp(-3000, 3000)
        tiup = { x, y, vx: batas((x - akhir.x) / dt), vy: batas((y - akhir.y) / dt) }
      }
      akhir = { x, y, t: e.timeStamp }
    }
    // Ketukan menekan kain ke belakang.
    const tekan = (e: PointerEvent) => {
      const r = kanvas.getBoundingClientRect()
      akhir = { x: e.clientX - r.x - kotak.x, y: -(e.clientY - r.y - kotak.y), t: e.timeStamp }
      tiup = { x: akhir.x, y: akhir.y, vx: 0, vy: 2600 }
    }
    const gambar = (_: number, delta: number) => {
      if (!tampak || performance.now() < mulai) return
      const dt = delta / 1000
      // Scroll ikut mengayunkan kain.
      const s = window.scrollY
      guncang += (gsap.utils.clamp(-5200, 5200, ((s - scroll) / Math.max(dt, 0.008)) * 1.6) - guncang) * 0.18
      scroll = s
      kain.maju(dt, tiup, guncang)
      if (tiup) tiup = Math.hypot(tiup.vx, tiup.vy) < 20 ? null : { ...tiup, vx: tiup.vx * 0.82, vy: tiup.vy * 0.82 }
      letak.array.set(kain.pos)
      letak.needsUpdate = true
      bentuk.computeVertexNormals()
      advance(performance.now())
    }
    const io = new IntersectionObserver(([e]) => (tampak = e.isIntersecting))
    const hilang = () => setMode('datar')

    io.observe(kanvas)
    gsap.ticker.add(gambar)
    area.addEventListener('pointermove', gerak)
    area.addEventListener('pointerdown', tekan)
    kanvas.addEventListener('webglcontextlost', hilang)
    return () => {
      batal = true
      io.disconnect()
      gsap.ticker.remove(gambar)
      area.removeEventListener('pointermove', gerak)
      area.removeEventListener('pointerdown', tekan)
      kanvas.removeEventListener('webglcontextlost', hilang)
      tekstur?.dispose()
    }
  }, [foto, tempat, gl, size.width, size.height, camera, advance, bahan, bentuk])

  return <mesh geometry={bentuk} material={bahan} frustumCulled={false} />
}

export default function Kain(props: { foto: Foto; tempat: () => DOMRect }) {
  return (
    <div className="kain-kanvas" aria-hidden>
      <Canvas flat linear frameloop="never" dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
        <Isi {...props} />
      </Canvas>
    </div>
  )
}
