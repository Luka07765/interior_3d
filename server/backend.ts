// data/backend.ts
export const BACKEND_DATA = {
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
