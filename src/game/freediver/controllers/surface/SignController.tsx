import { createController } from '@/engine'
import { gameFont } from '@/engine/utils'
import { createSignal } from 'solid-js'
import { Translations } from '@/game/freediver/data/Translations'
import { ropeAsset } from '@/assets'

// Where the scores are written on the board at the top of the rope
const board = { x: 25, y: 23, width: 125, height: 80 }
const lineGap = 18.4

export function createSignController(id: string) {
  
  const baseY = 240
  return createController({
    frames: [ropeAsset],
    init() {
      const [y, setY] = createSignal<number>(baseY)
      const [rotation, setRotation] = createSignal<number>(0)
      return {
        id,
        type: 'sign',
        x: () => -70,
        y,
        setY,
        rotation,
        setRotation,
        width: () => 170,
        height: () => 1700,
        origin: () => ({ x: 85, y: 200 }),
      }
    },
    onEnterFrame({ $, $age }) {
      const float = Math.cos(10 + $age / 10) * 2
      $.setY(baseY + float)
      $.setRotation(Math.sin(10 + $age / 50) * 3)
    },
    draw({ ctx, drawDefault, $scene }) {
      drawDefault()
      const t = Translations[$scene.gameState.options.locale]
      const { score } = $scene.gameState
      const lines = [
        `${t.score.lastDive}: ${score.currentDive}`,
        `${t.score.bestDive}: ${score.maxDive}`,
        `${t.score.totalScore}: ${score.total}`,
      ]
      ctx.beginPath()
      ctx.rect(board.x, board.y, board.width, board.height)
      ctx.clip()
      ctx.font = `14px ${gameFont}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = 'black'
      const middle = board.y + board.height / 2 - 2
      lines.forEach((line, n) => ctx.fillText(line, board.x + board.width / 2, middle + (n - 1) * lineGap))
    },
  })
}
