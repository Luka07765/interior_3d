"use client"

import { Canvas } from "@react-three/fiber"
import {
  OrbitControls,
  Grid,
  TransformControls,
  useGLTF,
  useTexture,
} from "@react-three/drei"
import { useRef, useState, useMemo } from "react"
import * as THREE from "three"

/* ================= BACKEND ================= */

const BACKEND_DATA = {
  room: { size: 10, height: 6, step: 0.1 },

  floor: { enabled: true },
  ceiling: { enabled: true },

  walls: {
    left: { enabled: true },
    right: { enabled: true },
    front: { enabled: true },
    back: { enabled: true },
  },

  boxes: [
    {
      id: "box1",
      title: "Main Box",
      width: 1,
      height: 1,
      depth: 1,
      x: 0,
      y: 0.5,
      z: 0,
      model: "/models/table.glb",
      texture: "/textures/wood.png",
    },
  ],
}

/* ================= UTILS ================= */

const snap = (v: number, step: number) => Math.round(v / step) * step

/* ================= PAGE ================= */

export default function Page() {
  return (
    <div style={{ width: "100vw", height: "100vh", background: "#111" }}>
      <R3FScene />
    </div>
  )
}

/* ================= SCENE ================= */

function R3FScene() {
  const { room, floor, ceiling, walls, boxes } = BACKEND_DATA

  const HALF = room.size / 2
  const COUNT = room.size / room.step

  return (
    <Canvas camera={{ position: [8, 8, 8], fov: 50 }}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 10, 5]} />

      {floor.enabled && <Grid args={[room.size, room.size]} />}

      {ceiling.enabled && (
        <Grid
          position={[0, room.height, 0]}
          rotation={[Math.PI, 0, 0]}
          args={[room.size, room.size]}
        />
      )}

      {walls.front.enabled && (
        <Grid position={[0, room.height / 2, -HALF]} rotation={[Math.PI / 2, 0, 0]} args={[room.size, room.height]} />
      )}
      {walls.back.enabled && (
        <Grid position={[0, room.height / 2, HALF]} rotation={[-Math.PI / 2, 0, 0]} args={[room.size, room.height]} />
      )}
      {walls.left.enabled && (
        <Grid position={[-HALF, room.height / 2, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2]} args={[room.size, room.height]} />
      )}
      {walls.right.enabled && (
        <Grid position={[HALF, room.height / 2, 0]} rotation={[Math.PI / 2, 0, -Math.PI / 2]} args={[room.size, room.height]} />
      )}

      {boxes.map((b) => (
        <BoxMesh key={b.id} data={b} room={room} HALF={HALF} COUNT={COUNT} />
      ))}

      <OrbitControls makeDefault />
    </Canvas>
  )
}

/* ================= MODEL ================= */

function BoxMesh({ data, room, HALF, COUNT }: any) {
  const ref = useRef<THREE.Group>(null!)
  const gltf = useGLTF(data.model) as any
  const texture = useTexture(data.texture) as THREE.Texture

  const [selected, setSelected] = useState(false)
  const [pos, setPos] = useState<[number, number, number]>([
    data.x,
    data.y,
    data.z,
  ])

  // APPLY TEXTURE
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

  // AUTO SCALE
  const scale = useMemo<[number, number, number]>(() => {
    const box = new THREE.Box3().setFromObject(gltf.scene)
    const size = new THREE.Vector3()
    box.getSize(size)

    return [
      data.width / size.x,
      data.height / size.y,
      data.depth / size.z,
    ]
  }, [gltf, data])

  const onObjectChange = () => {
    const p = ref.current.position

    let x = snap(p.x, room.step)
    let y = snap(p.y, room.step)
    let z = snap(p.z, room.step)

    x = Math.max(-HALF + 0.5, Math.min(HALF - 0.5, x))
    z = Math.max(-HALF + 0.5, Math.min(HALF - 0.5, z))
    y = Math.max(0.5, Math.min(room.height - 0.5, y))

    p.set(x, y, z)
    setPos([x, y, z])
  }

  return (
    <>
      {selected && (
        <TransformControls
          object={ref.current}
          mode="translate"
          onObjectChange={onObjectChange}
        />
      )}

      <group
        ref={ref}
        position={pos}
        scale={scale}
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
