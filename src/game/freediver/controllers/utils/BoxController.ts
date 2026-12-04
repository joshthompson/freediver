import { createController } from '@/engine'
import { emptyAsset } from '@/assets'
import { createObjectSignal } from '@/engine/utils'
import { useGameState } from '@/utils/GameStateContext'

// Draw solid boxes and triggers as coloured squares when debugging collisions
export const showDebugOutlines = false

// A draw hook that outlines a controller's box and tints it
export function debugOutline(color: string, tint: string) {
  return ({ ctx, $ }: { ctx: CanvasRenderingContext2D, $: { width: () => number, height: () => number } }) => {
    ctx.fillStyle = tint
    ctx.fillRect(0, 0, $.width(), $.height())
    ctx.strokeStyle = color
    ctx.lineWidth = 1
    ctx.strokeRect(-0.5, -0.5, $.width() + 1, $.height() + 1)
  }
}

export function createBoxController(
  id: string,
  props: Rect,
) {
  const state = useGameState()!

  return createController({
    frames: [emptyAsset],
    solid: { x: 0, y: 0, width: props.width, height: props.height },
    init() {
      return {
        id,
        type: 'box',
        ...createObjectSignal(props.x, 'x'),
        ...createObjectSignal(props.y, 'y'),
        ...createObjectSignal(props.width, 'width'),
        ...createObjectSignal(props.height, 'height'),
      }
    },
    draw: showDebugOutlines && state.gameState.options.debug ? debugOutline('red', '#FF000033') : undefined,
  })
}
