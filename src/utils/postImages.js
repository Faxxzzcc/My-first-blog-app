// 文章图片：正文用 [[image:图片ID]] 占位，图片压缩后单独保存在文章的 images 字段中
export const MAX_POST_IMAGES = 6
export const MAX_POST_IMAGE_SIZE = 3 * 1024 * 1024

const MAX_IMAGE_SIDE = 1280
const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']
const IMAGE_TOKEN_PATTERN = /\[\[image:([^\]]+)\]\]/g

export function getPostImageFileError(file) {
  if (!file) return '请选择图片文件'
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return '仅支持 JPG、PNG、WebP、GIF 格式的图片'
  }
  if (file.size > MAX_POST_IMAGE_SIZE) {
    return '单张图片大小不能超过 3MB'
  }
  return ''
}

export function createPostImageId() {
  return `img_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

export function createPostImageToken(id) {
  return `[[image:${id}]]`
}

// 将图片等比缩放到最大边 1280px 并转为 JPEG Data URL，减少 localStorage 占用
export function fileToPostImageDataUrl(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const image = new Image()

    image.onload = () => {
      try {
        const naturalWidth = image.naturalWidth
        const naturalHeight = image.naturalHeight
        if (!naturalWidth || !naturalHeight) {
          throw new Error('图片尺寸无效，请更换一张图片')
        }

        const scale = Math.min(
          1,
          MAX_IMAGE_SIDE / naturalWidth,
          MAX_IMAGE_SIDE / naturalHeight,
        )
        const width = Math.max(1, Math.round(naturalWidth * scale))
        const height = Math.max(1, Math.round(naturalHeight * scale))

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const context = canvas.getContext('2d')
        if (!context) {
          throw new Error('当前浏览器不支持图片处理')
        }

        // 透明图片转为 JPEG 时先铺白底，避免出现黑色背景
        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, width, height)
        context.drawImage(image, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      } catch (error) {
        reject(error)
      } finally {
        URL.revokeObjectURL(objectUrl)
      }
    }

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('图片读取失败，请更换一张图片'))
    }

    image.src = objectUrl
  })
}

// 去掉正文中的图片占位符，得到纯文字内容
export function stripImageTokens(content) {
  return String(content ?? '').replace(/\[\[image:[^\]]+\]\]/g, '')
}

// 仅保留正文中实际引用了的图片，避免移除占位符后仍保存无用图片
export function prunePostImages(images, content) {
  const usedIds = new Set()
  for (const match of String(content ?? '').matchAll(IMAGE_TOKEN_PATTERN)) {
    usedIds.add(match[1])
  }
  return (images ?? []).filter((image) => image?.id && usedIds.has(image.id))
}

// 将正文片段和图片占位符拆开，供详情页按顺序渲染文字和图片
export function splitContentByImages(content) {
  const text = String(content ?? '')
  const blocks = []
  let cursor = 0

  for (const match of text.matchAll(IMAGE_TOKEN_PATTERN)) {
    if (match.index > cursor) {
      blocks.push({ type: 'text', value: text.slice(cursor, match.index) })
    }
    blocks.push({ type: 'image', id: match[1] })
    cursor = match.index + match[0].length
  }

  if (cursor < text.length) {
    blocks.push({ type: 'text', value: text.slice(cursor) })
  }

  return blocks
}
