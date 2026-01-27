"use client"

import { Canvas } from "@react-three/fiber"
import {OrbitControls,} from "@react-three/drei"
import { BACKEND_DATA } from "@/server/backend"
import RoomShell from "@/components/room.Shell"
import BoxMesh from "@/components/box"
export default function Page() {
   const { room, boxes } = BACKEND_DATA
  const HALF = room.size / 2

  return (
    <div style={{ width: "100vw", height: "100vh", background: "#111" }}>
    <Canvas camera={{ position: [8, 8, 8], fov: 50 }}>
       {/* Lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 10, 5]} />
 {/* Walls,Floor,Cealing */}
      <RoomShell />
 {/* Boxes */}
      {boxes.map((b) => (
        <BoxMesh key={b.id} data={b} room={room} HALF={HALF} />
      ))}
 {/* Camera */}
      <OrbitControls makeDefault />
    </Canvas>
    </div>
  )
}



