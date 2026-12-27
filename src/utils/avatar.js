// 头像上传：限制源文件大小，并压缩成 256x256 的 JPEG Data URL，避免 localStorage 占用过大
const AVATAR_SIZE = 256
const MAX_FILE_SIZE = 2 * 1024 * 1024
const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']

export function getAvatarFileError(file) {
  if (!file) return '请选择图片文件'
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return '仅支持 JPG、PNG、WebP、GIF 格式的图片'
  }
  if (file.size > MAX_FILE_SIZE) {
    return '图片大小不能超过 2MB'
  }
  return ''
}

export function fileToAvatarDataUrl(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const image = new Image()

    image.onload = () => {
      try {
        const side = Math.min(image.naturalWidth, image.naturalHeight)
        if (!side) {
          throw new Error('图片尺寸无效，请更换一张图片')
        }

        const canvas = document.createElement('canvas')
        canvas.width = AVATAR_SIZE
        canvas.height = AVATAR_SIZE
        const context = canvas.getContext('2d')
        if (!context) {
          throw new Error('当前浏览器不支持图片处理')
        }

        // 居中裁剪为正方形，避免头像被拉伸
        context.fillStyle = '#ffffff'
        context.fillRect(0, 0, AVATAR_SIZE, AVATAR_SIZE)
        context.drawImage(
          image,
          (image.naturalWidth - side) / 2,
          (image.naturalHeight - side) / 2,
          side,
          side,
          0,
          0,
          AVATAR_SIZE,
          AVATAR_SIZE,
        )
        resolve(canvas.toDataURL('image/jpeg', 0.86))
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
