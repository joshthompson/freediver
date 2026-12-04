import { emptyAsset } from '@/assets'
import { createController } from '@/engine'
import { clearShadow, gameFont, roundedRect, setShadow } from '@/engine/utils'
import { Locale, Translations } from '../../data/Translations'

type Translation = typeof Translations[Locale]

const height = 26

// A little wooden board with a shop's name on it, centred in `width`, in the game's language
export function createShopSignController(id: string, props: {
  x: number
  y: number
  width: number
  name: (t: Translation) => string
}) {
  return createController({
    frames: [emptyAsset],
    drawReach: 8,
    init() {
      return {
        id,
        type: 'shop-sign',
        x: () => props.x,
        y: () => props.y,
        width: () => props.width,
        height: () => height,
      }
    },
    draw({ ctx, $scene }) {
      const name = props.name(Translations[$scene.gameState.options.locale])
      ctx.font = `15px ${gameFont}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const width = ctx.measureText(name).width + 28
      const x = (props.width - width) / 2

      // The board, its edge and the shadow under it
      setShadow(ctx, '#00000066', 4, 0, 2)
      roundedRect(ctx, x, 0, width, height, 5)
      ctx.fillStyle = '#5C3A24'
      ctx.fill()
      clearShadow(ctx)
      roundedRect(ctx, x + 2, 2, width - 4, height - 4, 3)
      ctx.fillStyle = '#9A6640'
      ctx.fill()
      ctx.fillStyle = '#C08A5C'
      ctx.fillRect(x + 4, 2, width - 8, 1)

      ctx.fillStyle = '#4A2E1C'
      ctx.fillText(name, props.width / 2 + 1, 14)
      ctx.fillStyle = '#F3E3C3'
      ctx.fillText(name, props.width / 2, 13)
    },
  })
}
