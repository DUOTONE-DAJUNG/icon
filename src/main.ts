import { on, showUI } from '@create-figma-plugin/utilities'

type ImportSvgPayload = {
  svg: string
}

function handleImportSvg({ svg }: ImportSvgPayload) {
  try {
    const node = figma.createNodeFromSvg(svg)
    const { x, y } = figma.viewport.center
    node.x = x - node.width / 2
    node.y = y - node.height / 2
    figma.currentPage.appendChild(node)
    figma.currentPage.selection = [node]
    figma.viewport.scrollAndZoomIntoView([node])

    figma.ui.postMessage({
      type: 'IMPORT_RESULT',
      message: 'SVG 아이콘을 캔버스에 삽입했습니다.'
    })
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'SVG를 처리하는 중 오류가 발생했습니다.'
    figma.ui.postMessage({
      type: 'IMPORT_ERROR',
      message
    })
  }
}

function handleClose() {
  figma.closePlugin()
}

export default function () {
  on('IMPORT_SVG', handleImportSvg)
  on('CLOSE', handleClose)
  showUI({ height: 680, width: 420, title: 'AI Vector Icon Generator' })
}
