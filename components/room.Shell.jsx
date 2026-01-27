"use client"

import { Grid } from "@react-three/drei"
import {BACKEND_DATA} from "@/server/backend"


export default function RoomShell() {
    const { room, floor, ceiling, walls } = BACKEND_DATA
  const HALF = room.size / 2

  return (
    <>
      {floor.enabled && <Grid args={[room.size, room.size]} />}

      {ceiling.enabled && (
        <Grid
          position={[0, room.height, 0]}
          rotation={[Math.PI, 0, 0]}
          args={[room.size, room.size]}
        />
      )}

      {walls.front.enabled && (
        <Grid
          position={[0, room.height / 2, -HALF]}
          rotation={[Math.PI / 2, 0, 0]}
          args={[room.size, room.height]}
        />
      )}
      {walls.back.enabled && (
        <Grid
          position={[0, room.height / 2, HALF]}
          rotation={[-Math.PI / 2, 0, 0]}
          args={[room.size, room.height]}
        />
      )}
      {walls.left.enabled && (
        <Grid
          position={[-HALF, room.height / 2, 0]}
          rotation={[Math.PI / 2, 0, Math.PI / 2]}
          args={[room.size, room.height]}
        />
      )}
      {walls.right.enabled && (
        <Grid
          position={[HALF, room.height / 2, 0]}
          rotation={[Math.PI / 2, 0, -Math.PI / 2]}
          args={[room.size, room.height]}
        />
      )}
    </>
  )
}
