"use client"

import { Canvas } from "@react-three/fiber"
import {
  OrbitControls,
  TransformControls,
  useGLTF,
  useTexture,
  Html,
} from "@react-three/drei"
import { useRef, useState, useMemo } from "react"
import * as THREE from "three"
import { BACKEND_DATA } from "@/server/backend"
import RoomShell from "@/components/room.Shell"

const snap = (v: number, step: number) => Math.round(v / step) * step

export default function Page() {
  return (
    <div style={{ width: "100vw", height: "100vh", background: "#111" }}>
      <R3FScene />
    </div>
  )
}

/* ================= SCENE ================= */

function R3FScene() {
  const { room, boxes } = BACKEND_DATA
  const HALF = room.size / 2

  return (
    <Canvas camera={{ position: [8, 8, 8], fov: 50 }}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 10, 5]} />

      <RoomShell />

      {boxes.map((b) => (
        <BoxMesh key={b.id} data={b} room={room} HALF={HALF} />
      ))}

      <OrbitControls makeDefault />
    </Canvas>
  )
}

/* ================= BOX ================= */

function BoxMesh({ data, room, HALF }: any) {
  const ref = useRef<THREE.Group>(null!)
  const gltf = useGLTF(data.model) as any
  const texture = useTexture(data.texture) as THREE.Texture

  const [selected, setSelected] = useState(false)
  const [mode, setMode] = useState<"translate" | "rotate" | "scale">("translate")
  const [pos, setPos] = useState<[number, number, number]>([
    data.x,
    data.y,
    data.z,
  ])

  /* ---------- MATERIAL ---------- */
  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping

    gltf.scene.traverse((o: any) => {
      if (o.isMesh) {
        const mat = o.material as THREE.MeshStandardMaterial
        mat.map = texture
        mat.color.set(1, 1, 1)
        mat.roughness = 0.6
        mat.metalness = 0.1
        mat.needsUpdate = true
      }
    })
  }, [gltf, texture])

  /* ---------- AUTO SCALE ---------- */
  const baseScale = useMemo<[number, number, number]>(() => {
    const box = new THREE.Box3().setFromObject(gltf.scene)
    const size = new THREE.Vector3()
    box.getSize(size)

    return [
      data.width / size.x,
      data.height / size.y,
      data.depth / size.z,
    ]
  }, [gltf, data])

  /* ---------- TRANSFORM LOGIC ---------- */
  const onObjectChange = () => {
    const obj = ref.current

    if (mode === "translate") {
      const p = obj.position

      let x = snap(p.x, room.step)
      let y = snap(p.y, room.step)
      let z = snap(p.z, room.step)

      x = Math.max(-HALF + 0.5, Math.min(HALF - 0.5, x))
      z = Math.max(-HALF + 0.5, Math.min(HALF - 0.5, z))
      y = Math.max(0.5, Math.min(room.height - 0.5, y))

      p.set(x, y, z)
      setPos([x, y, z])
    }

    if (mode === "scale") {
      const s = obj.scale

      const w = snap(s.x * data.width, room.step)
      const h = snap(s.y * data.height, room.step)
      const d = snap(s.z * data.depth, room.step)

      obj.scale.set(
        w / data.width,
        h / data.height,
        d / data.depth
      )
    }

    if (mode === "rotate") {
      obj.rotation.x = snap(obj.rotation.x, Math.PI / 12)
      obj.rotation.y = snap(obj.rotation.y, Math.PI / 12)
      obj.rotation.z = snap(obj.rotation.z, Math.PI / 12)
    }
  }

  return (
    <>
      {selected && (
        <>
          <TransformControls
            object={ref.current}
            mode={mode}
            onObjectChange={onObjectChange}
          />

          {/* ICONS */}
          <Html position={[0, 1.6, 0]} center>
            <div style={{ display: "flex", gap: 8 }}>
              <button onClick={() => setMode("translate")}>⬍</button>
              <button onClick={() => setMode("rotate")}>⟳</button>
              <button onClick={() => setMode("scale")}>⬚</button>
            </div>
          </Html>
        </>
      )}

      <group
        ref={ref}
        position={pos}
        scale={baseScale}
        onPointerDown={(e) => {
          e.stopPropagation()
          setSelected(true)
        }}
      >
        <primitive object={gltf.scene.clone()} />
      </group>
    </>
  )
}
