import { bubbleAsset, emptyAsset } from '@/assets'
import { createController, Scene } from '@/engine'
import { createObjectSignal } from '@/engine/utils'
import { getDiver, touchesDiver } from './Hazard'

export type AirPocketController = ReturnType<typeof createAirPocketController>

const glowReach = 30

// A space you stay inside to breathe. Whatever owns the breathing rules asks `contains` each frame
export function createAirPocketController(id: string, props: { x: number, y: number, radius: number }) {
  return createController({
    frames: [emptyAsset],
    drawReach: glowReach,
    init() {
      const wobble = createObjectSignal(1, 'wobble')
      return {
        id,
        type: 'air-pocket',
        x: () => props.x - props.radius,
        y: () => props.y - props.radius,
        width: () => props.radius * 2,
        height: () => props.radius * 2,
        ...wobble,
        xScale: wobble.wobble,
        yScale: () => 2 - wobble.wobble(),
        contains: (point: Vector) => Math.hypot(point.x - props.x, point.y - props.y) < props.radius,
      }
    },
    onEnterFrame({ $, $age }) {
      $.setWobble(1 + Math.sin($age / 20 + props.x) * 0.02)
    },
    // A glassy bubble drawn rather than a picture, so it stays crisp however big it is
    draw({ ctx }) {
      const r = props.radius
      const circle = () => {
        ctx.beginPath()
        ctx.arc(r, r, r, 0, Math.PI * 2)
      }

      // A soft glow around it
      const glow = ctx.createRadialGradient(r, r, r, r, r, r + glowReach)
      glow.addColorStop(0, 'rgba(170, 225, 255, 0.11)')
      glow.addColorStop(0.5, 'rgba(170, 225, 255, 0.03)')
      glow.addColorStop(1, 'rgba(170, 225, 255, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(r, r, r + glowReach, 0, Math.PI * 2)
      ctx.arc(r, r, r, 0, Math.PI * 2, true)
      ctx.fill()

      // Faint inside, with a brighter rim
      const body = ctx.createRadialGradient(r, r, 0, r, r, r)
      body.addColorStop(0, 'rgba(170, 225, 255, 0.07)')
      body.addColorStop(0.877, 'rgba(170, 225, 255, 0.07)')
      body.addColorStop(0.99, 'rgba(200, 240, 255, 0.35)')
      body.addColorStop(1, 'rgba(200, 240, 255, 0)')
      ctx.fillStyle = body
      circle()
      ctx.fill()

      // And a highlight, up and to the left
      const shine = ctx.createRadialGradient(r * 0.6, r * 0.5, 0, r * 0.6, r * 0.5, r * 0.287)
      shine.addColorStop(0, 'rgba(255, 255, 255, 0.22)')
      shine.addColorStop(1, 'rgba(255, 255, 255, 0)')
      ctx.fillStyle = shine
      circle()
      ctx.fill()
    },
  })
}

// Whether the diver's middle is inside any air pocket
export function isInAirPocket(pockets: AirPocketController[], $scene: Scene) {
  const diver = getDiver($scene)
  if (!diver) return false
  const center = diver.data.center()
  return pockets.some(pocket => pocket.data.contains(center))
}

// A pickup that gives back a fixed amount of oxygen once, then floats back after a while
export function createAirBubbleController(id: string, props: {
  x: number
  y: number
  amount?: number
  respawnSeconds?: number
}) {
  const size = 44
  const amount = props.amount ?? 25
  const respawnFrames = (props.respawnSeconds ?? 10) * 25

  return createController({
    frames: [bubbleAsset],
    init() {
      const gone = createObjectSignal(0, 'gone') // Frames until it floats back
      return {
        id,
        type: 'air-bubble',
        x: () => props.x - size / 2,
        ...createObjectSignal(props.y - size / 2, 'y'),
        ...gone,
        width: () => size,
        height: () => size,
        style: () => ({
          opacity: gone.gone() > 0 ? 0 : 0.9,
          filter: 'drop-shadow(0 0 6px rgba(200, 255, 255, 0.9))',
        }),
      }
    },
    onEnterFrame({ $, $scene, $age }) {
      $.setY(props.y - size / 2 + Math.sin($age / 10 + props.x) * 5)
      if ($.gone() > 0) {
        $.setGone($.gone() - 1)
        return
      }
      if (touchesDiver($scene, props.x, props.y, size / 2)) {
        $scene.gameStateActions.heal(amount)
        $.setGone(respawnFrames)
      }
    },
  })
}
