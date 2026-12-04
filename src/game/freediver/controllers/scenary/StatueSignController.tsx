import { boneAsset, statueSignAsset } from '@/assets'
import { createController } from '@/engine'
import { gameFont, silhouette } from '@/engine/utils'

// Where the bones and the count sit on the sign's board
const board = { x: 24, y: 28, width: 152 }
const columns = 5
const gap = { x: 6, y: 4 }

// Sign by the statue showing how many bones have been delivered, hinting that more are needed
export function createStatueSignController(id: string, props: { x: number }) {
  return createController({
    frames: [statueSignAsset],
    init() {
      return {
        id,
        type: 'statue-sign',
        x: () => props.x,
        y: () => 690 - 230,
        width: () => 200,
        height: () => 230,
      }
    },
    draw({ ctx, drawDefault, image, $scene }) {
      drawDefault()
      const { bones, delivered } = $scene.gameState.questState.corgi
      const total = bones.length
      const bone = image(boneAsset)
      const boneWidth = (board.width - gap.x * (columns - 1)) / columns
      const boneHeight = bone ? boneWidth * bone.height / bone.width : boneWidth * 2 / 3
      const rows = Math.ceil(total / columns)

      if (bone) {
        const missing = silhouette(bone.image as HTMLImageElement)
        for (let n = 0; n < total; n++) {
          const x = board.x + (n % columns) * (boneWidth + gap.x)
          const y = board.y + Math.floor(n / columns) * (boneHeight + gap.y)
          // The ones still to find are only shadows
          ctx.globalAlpha = n < delivered ? 1 : 0.3
          ctx.drawImage(n < delivered ? bone.image : missing, x, y, boneWidth, boneHeight)
        }
        ctx.globalAlpha = 1
      }

      ctx.font = `22px ${gameFont}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#5A3A1E'
      const bonesHeight = rows * boneHeight + (rows - 1) * gap.y
      ctx.fillText(`${delivered} / ${total}`, board.x + board.width / 2, board.y + bonesHeight + 8 + 14)
    },
  })
}
