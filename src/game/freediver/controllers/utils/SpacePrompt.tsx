import { emptyAsset } from '@/assets'
import { createController } from '@/engine'
import { clearShadow, createObjectSignal, gameFont, Key, roundedRect, setShadow } from '@/engine/utils'
import { Locale, Translations } from '../../data/Translations'

const pauseGap = 120 // ms between frames that means gameplay was paused in between
const fadeIn = 300 // ms
const height = 30
const fontSize = 19.2
const keyPadding = 8
const gap = 6

type Translation = typeof Translations[Locale]

// "SPACE: <action>", shown above something you can use while you're close enough, like a Portal or
// the shop. Call freshPress every frame to find out whether SPACE was just pressed
export function createSpacePrompt(id: string, props: {
  type: string
  x: number
  y: number
  width: number
  action: (t: Translation) => string
}) {
  let spaceWasDown = true // Only a fresh press counts, not one already held when it appears
  let lastFrame = 0
  let shownAt = 0

  const controller = createController({
    frames: [emptyAsset],
    drawReach: { left: 120, right: 120, top: 4, bottom: 4 }, // A long action is wider than what it's over
    init() {
      const shownIn = createObjectSignal(undefined as Locale | undefined, 'shownIn') // The language to show it in
      return {
        id,
        type: props.type,
        x: () => props.x,
        y: () => props.y,
        width: () => props.width,
        height: () => height,
        ...shownIn,
        style: () => ({ display: shownIn.shownIn() ? 'block' : 'none' }),
      }
    },
    draw({ ctx, $ }) {
      const locale = $.shownIn()
      if (!locale) return
      const t = Translations[locale]
      const key = t.instructions.spacebar
      const action = props.action(t)

      ctx.globalAlpha *= Math.min(1, (Date.now() - shownAt) / fadeIn)
      ctx.font = `${fontSize}px ${gameFont}`
      ctx.textBaseline = 'middle'
      ctx.textAlign = 'left'
      const keyWidth = ctx.measureText(key).width + keyPadding * 2
      const actionWidth = ctx.measureText(action).width
      const x = (props.width - (keyWidth + gap + actionWidth)) / 2
      const middle = height / 2 - 2

      // The key, as a white keycap
      roundedRect(ctx, x, middle - fontSize * 0.75, keyWidth, fontSize * 1.5, 4)
      ctx.fillStyle = 'white'
      ctx.fill()
      ctx.fillStyle = 'black'
      ctx.fillText(key, x + keyPadding, middle + 1)

      setShadow(ctx, '#000', 3, 1, 1)
      ctx.fillStyle = 'white'
      ctx.fillText(action, x + keyWidth + gap, middle + 1)
      clearShadow(ctx)
    },
  })

  return {
    controller,
    // Shows the prompt in this language, or hides it
    show: (locale: Locale | undefined) => {
      if (locale && !controller.data.shownIn()) shownAt = Date.now()
      controller.data.setShownIn(locale)
    },
    // Whether SPACE went down since the last frame. A SPACE held over from while gameplay was
    // paused, like the one that closed a dialog, isn't a fresh press
    freshPress: () => {
      const now = Date.now()
      const spaceDown = Key.isDown(' ')
      const pressed = spaceDown && !spaceWasDown && now - lastFrame < pauseGap
      spaceWasDown = spaceDown
      lastFrame = now
      return pressed
    },
  }
}
