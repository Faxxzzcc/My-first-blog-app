import { useRef, useState } from 'react'
import { App, Button, Image, Tooltip, Typography, Upload } from 'antd'
import { DeleteOutlined, UploadOutlined } from '@ant-design/icons'
import {
  createPostImageId,
  fileToPostImageDataUrl,
  getPostImageFileError,
  MAX_POST_IMAGE_SIZE,
  MAX_POST_IMAGES,
} from '../../utils/postImages'
import './index.css'

const { Text } = Typography

// 文章图片上传组件：只在本机读取、压缩图片，并通过 onAdd 交给编辑器插入正文占位符
function PostImageUploader({ images = [], onAdd, onRemove }) {
  const { message } = App.useApp()
  const [processing, setProcessing] = useState(false)
  const pendingCountRef = useRef(0)
  const reachedMax = images.length >= MAX_POST_IMAGES

  const handleBeforeUpload = (file) => {
    const error = getPostImageFileError(file)
    if (error) {
      message.error(error)
      return Upload.LIST_IGNORE
    }

    if (images.length + pendingCountRef.current >= MAX_POST_IMAGES) {
      message.warning(`每篇文章最多添加 ${MAX_POST_IMAGES} 张图片`)
      return Upload.LIST_IGNORE
    }

    pendingCountRef.current += 1
    setProcessing(true)

    fileToPostImageDataUrl(file)
      .then((dataUrl) => {
        onAdd?.({
          id: createPostImageId(),
          name: file.name || '文章图片',
          src: dataUrl,
        })
        message.success('图片已插入正文')
      })
      .catch((uploadError) => {
        message.error(uploadError.message || '图片处理失败，请重试')
      })
      .finally(() => {
        pendingCountRef.current -= 1
        if (pendingCountRef.current <= 0) {
          pendingCountRef.current = 0
          setProcessing(false)
        }
      })

    // 阻止 Upload 发起网络请求，只使用压缩后的本地 Data URL
    return Upload.LIST_IGNORE
  }

  return (
    <div className="post-image-uploader">
      <div className="post-image-toolbar">
        <Upload
          accept="image/jpeg,image/png,image/webp,image/gif"
          beforeUpload={handleBeforeUpload}
          disabled={processing || reachedMax}
          multiple
          showUploadList={false}
        >
          <Button
            icon={<UploadOutlined />}
            loading={processing}
            disabled={reachedMax}
          >
            {processing ? '图片处理中' : '添加图片'}
          </Button>
        </Upload>
        <Text type="secondary" className="post-image-hint">
          支持 JPG、PNG、WebP、GIF，单张不超过 {MAX_POST_IMAGE_SIZE / 1024 / 1024}MB，最多{' '}
          {MAX_POST_IMAGES} 张；图片会插入到正文光标位置。
        </Text>
      </div>

      {images.length > 0 && (
        <div className="post-image-list">
          <Image.PreviewGroup>
            {images.map((image) => (
              <div className="post-image-item" key={image.id}>
                <Image
                  alt={image.name || '文章图片'}
                  className="post-image-thumb"
                  height={120}
                  src={image.src}
                  width="100%"
                />
                <div className="post-image-item-bar">
                  <Text
                    ellipsis
                    type="secondary"
                    className="post-image-name"
                  >
                    {image.name || '文章图片'}
                  </Text>
                  <Tooltip title="从正文移除这张图片">
                    <Button
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => onRemove?.(image.id)}
                      size="small"
                      type="text"
                    />
                  </Tooltip>
                </div>
              </div>
            ))}
          </Image.PreviewGroup>
        </div>
      )}
    </div>
  )
}

export default PostImageUploader
