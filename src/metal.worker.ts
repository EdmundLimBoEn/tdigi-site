import { createRecoil, type Stage, type View } from './recoil'

let stage: Stage
let render: (() => void) | undefined
onmessage = async ({ data }: MessageEvent<Stage | View>) => {
  if ('canvas' in data) {
    stage = data
    stage.canvas.addEventListener('webglcontextlost', () => postMessage('lost'))
    try {
      render = await createRecoil(stage)
    } catch {
      postMessage('unsupported')
      return
    }
  } else stage.view = data
  if (render) {
    render()
    postMessage(stage.view.progress)
  }
}
