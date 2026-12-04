import { createController } from '@/engine'
import { lightAsset, lightGreenAsset } from '@/assets'
import { blurredImage, createObjectSignal } from '@/engine/utils'

const fadeTicks = 125 // 5 seconds to fade in and out again
const brightest = 0.2

export function createLightRayController(
  id: string,
  props: {
    x: number
    type?: 'white' | 'green'
  },
) {

  const type = props.type ?? 'white'
  const asset = type === 'white' ? lightAsset : lightGreenAsset
  const blur = type === 'white' ? 10 : 20
  const width = Math.random() * 30 + 70
  const height = 400
  const fadeStart = Math.random() * fadeTicks
  let soft: ReturnType<typeof blurredImage> | undefined // The ray blurred once, then drawn every time

  return createController({
    frames: [asset],
    drawReach: blur * 3,
    init() {
      const fade = createObjectSignal(fadeStart, 'fade')
      return {
        id,
        type: 'light',
        ...createObjectSignal(props.x + Math.random() * 20 - 10, 'x'),
        ...createObjectSignal(type === 'white' ? -10 : Math.random() * 30 - 15, 'rotation'),
        ...fade,
        y: () => 0,
        width: () => width,
        height: () => height,
        origin: () => ({ x: width / 2, y: 0 }), // Swings from its top
        // Fades in to its brightest and out again, over and over
        style: () => ({ opacity: brightest * (1 - Math.abs(2 * (fade.fade() % fadeTicks) / fadeTicks - 1)) }),
      }
    },
    onEnterFrame({ $, $scene }) {
      $.setFade($.fade() + 1)
      const offset = $.x() - $scene.canvas.get().x()
      if (offset < -100) {
        $.setX($.x() + $scene.canvas.get().width() + 200)
        if (type === 'green') $.setRotation(Math.random() * 30 - 15)
      }
      if (offset > $scene.canvas.get().width() + 100) {
        $.setX($.x() - $scene.canvas.get().width() - 200)
        if (type === 'green') $.setRotation(Math.random() * 30 - 15)
      }
    },
    draw({ ctx, image }) {
      const ray = image(asset)
      if (!ray) return
      soft ??= blurredImage(ray.image, width, height, blur)
      ctx.drawImage(soft.canvas, -soft.margin, -soft.margin)
    },
  })
}
