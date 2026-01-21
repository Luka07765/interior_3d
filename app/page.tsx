"use client"

import { Canvas } from "@react-three/fiber"
import { OrbitControls, Edges, Grid, TransformControls } from "@react-three/drei"
import { useRef, useState } from "react"
import * as THREE from "three"

/* ================= GRID CONFIG ================= */

const GRID_SIZE = 10
const GRID_HEIGHT = 6
const STEP = 1

const HALF = GRID_SIZE / 2
const COUNT = GRID_SIZE / STEP

/* ================= SNAP ================= */

const snap = (v: number) => Math.round(v / STEP) * STEP

/* ================= COMPONENT ================= */

export default function R3FScene() {
  const boxRef = useRef<THREE.Mesh>(null!)
  const controlRef = useRef<any>(null)

  const [selected, setSelected] = useState(false)
  const [pos, setPos] = useState<[number, number, number]>([0, 0.5, 0])

  /* ================= LOGIC ================= */

  const onObjectChange = () => {
    const p = boxRef.current.position

    let x = snap(p.x)
    let y = snap(p.y)
    let z = snap(p.z)

    // clamp inside room
    x = Math.max(-HALF + 0.5, Math.min(HALF - 0.5, x))
    z = Math.max(-HALF + 0.5, Math.min(HALF - 0.5, z))
    y = Math.max(0.5, Math.min(GRID_HEIGHT - 0.5, y))

    // convert to grid index
    const gx = Math.round(x + HALF - 0.5)
    const gz = Math.round(z + HALF - 0.5)

    const touchingWall =
      gx === 0 ||
      gx === COUNT - 1 ||
      gz === 0 ||
      gz === COUNT - 1

    // ❗ restriction: no floating
    if (!touchingWall) {
      y = 0.5
    }

    p.set(x, y, z)
    setPos([x, y, z])
  }

  /* ================= RENDER ================= */

  return (
    <Canvas camera={{ position: [8, 8, 8], fov: 50 }}>
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 10, 5]} />

      {/* FLOOR */}
      <Grid position={[0, 0, 0]} args={[GRID_SIZE, GRID_SIZE]} />

      {/* CEILING */}
      <Grid
        position={[0, GRID_HEIGHT, 0]}
        rotation={[Math.PI, 0, 0]}
        args={[GRID_SIZE, GRID_SIZE]}
      />

      {/* WALL GRIDS */}
      <Grid position={[0, GRID_HEIGHT / 2, -HALF]} rotation={[Math.PI / 2, 0, 0]} args={[GRID_SIZE, GRID_HEIGHT]} />
      <Grid position={[0, GRID_HEIGHT / 2, HALF]} rotation={[-Math.PI / 2, 0, 0]} args={[GRID_SIZE, GRID_HEIGHT]} />
      <Grid position={[-HALF, GRID_HEIGHT / 2, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2]} args={[GRID_SIZE, GRID_HEIGHT]} />
      <Grid position={[HALF, GRID_HEIGHT / 2, 0]} rotation={[Math.PI / 2, 0, -Math.PI / 2]} args={[GRID_SIZE, GRID_HEIGHT]} />

      {/* TRANSFORM GIZMO */}
      {selected && (
        <TransformControls
          ref={controlRef}
          object={boxRef.current}
          mode="translate"
          onObjectChange={onObjectChange}
        />
      )}

      {/* BOX */}
      <mesh
        ref={boxRef}
        position={pos}
        onPointerDown={(e) => {
          e.stopPropagation()
          setSelected(true)
        }}
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={selected ? "orange" : "red"} />
        <Edges color="black" />
      </mesh>

      <OrbitControls makeDefault />
    </Canvas>
  )
}
