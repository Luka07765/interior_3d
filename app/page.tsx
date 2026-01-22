"use client"

import { Canvas } from "@react-three/fiber"
import { OrbitControls, Grid, Edges, TransformControls } from "@react-three/drei"
import { useRef, useState } from "react"
import * as THREE from "three"
import { useGLTF } from "@react-three/drei"

/* ================= BACKEND FAKE DATA ================= */

const BACKEND_DATA = {
  room: {
    size: 10,
    height: 6,
    step: 0.1,
  },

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
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [8, 8, 8], fov: 50 }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 10, 5]} />

      {/* FLOOR */}
      {floor.enabled && <Grid position={[0, 0, 0]} args={[room.size, room.size]} />}

      {/* CEILING */}
      {ceiling.enabled && (
        <Grid
          position={[0, room.height, 0]}
          rotation={[Math.PI, 0, 0]}
          args={[room.size, room.size]}
        />
      )}

      {/* WALLS */}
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

      {/* BOXES */}
      {boxes.map((b) => (
        <BoxMesh key={b.id} data={b} room={room} HALF={HALF} COUNT={COUNT} />
      ))}

      <OrbitControls makeDefault />
    </Canvas>
  )
}

/* ================= BOX ================= */

function BoxMesh({ data, room, HALF, COUNT }: any) {
  const ref = useRef<THREE.Mesh>(null!)
  const [selected, setSelected] = useState(false)
  const [pos, setPos] = useState<[number, number, number]>([
    data.x,
    data.y,
    data.z,
  ])

  const onObjectChange = () => {
    const p = ref.current.position

    let x = snap(p.x, room.step)
    let y = snap(p.y, room.step)
    let z = snap(p.z, room.step)

    x = Math.max(-HALF + 0.5, Math.min(HALF - 0.5, x))
    z = Math.max(-HALF + 0.5, Math.min(HALF - 0.5, z))
    y = Math.max(0.5, Math.min(room.height - 0.5, y))

    const gx = Math.round(x + HALF - 0.5)
    const gz = Math.round(z + HALF - 0.5)

    const touchingWall =
      gx === 0 || gx === COUNT - 1 || gz === 0 || gz === COUNT - 1

    if (!touchingWall) y = 0.5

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

      <mesh
        ref={ref}
        position={pos}
        onPointerDown={(e) => {
          e.stopPropagation()
          setSelected(true)
        }}
      >
        <boxGeometry args={[data.width, data.height, data.depth]} />
        <meshStandardMaterial color={selected ? "orange" : "red"} />
        <Edges />
      </mesh>
    </>
  )
}
