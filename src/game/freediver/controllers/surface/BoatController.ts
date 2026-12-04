import { createController } from '@/engine'
import { boatAsset } from '@/assets'
import { createObjectSignal } from '@/engine'

export function createBoatController(id: string) {
  const baseY = 300
  const width = 200
  const height = 47
  return createController({
    frames: [boatAsset],
    init() {
      return {
        id,
        type: 'boat',
        x: () => 250,
        ...createObjectSignal(baseY, 'y'),
        width: () => width,
        height: () => height,
      }
    },
    onEnterFrame({ $, $age }) {
      const float = Math.cos(10 + $age / 10) * 2
      $.setY(baseY + float)
    },
    // The water it sits in, over the bottom of the hull
    draw({ ctx, drawDefault }) {
      drawDefault()
      const water = ctx.createLinearGradient(0, height, 0, 0)
      water.addColorStop(0, '#399cdcEE')
      water.addColorStop(0.2, '#399cdcEE')
      water.addColorStop(0.3, '#399cdc00')
      ctx.fillStyle = water
      ctx.fillRect(0, 0, width, height)
    },
  })
}
