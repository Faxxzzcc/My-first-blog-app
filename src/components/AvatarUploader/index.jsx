import { useState } from 'react'
import { App, Avatar, Button, Input, Space, Typography, Upload } from 'antd'
import { UploadOutlined, UserOutlined } from '@ant-design/icons'
import { fileToAvatarDataUrl, getAvatarFileError } from '../../utils/avatar'
import './index.css'

const { Text } = Typography

// 头像上传组件：既支持选择本地图片，也保留粘贴图片地址的方式
function AvatarUploader({ value = '', onChange, fallback = '' }) {
  const { message } = App.useApp()
  const [processing, setProcessing] = useState(false)
  const isDataUrl = value.startsWith('data:')
  const previewSrc = value || fallback

  const handleBeforeUpload = (file) => {
    const error = getAvatarFileError(file)
    if (error) {
      message.error(error)
      return Upload.LIST_IGNORE
    }

    setProcessing(true)
    fileToAvatarDataUrl(file)
      .then((dataUrl) => {
        onChange?.(dataUrl)
        message.success('头像已处理，点击“保存资料”后生效')
      })
      .catch((error) => {
        message.error(error.message || '头像处理失败，请重试')
      })
      .finally(() => {
        setProcessing(false)
      })

    // 阻止 Upload 自动发起上传请求，只使用本地读取的图片
    return Upload.LIST_IGNORE
  }

  return (
    <div className="avatar-uploader">
      <Avatar
        size={80}
        src={previewSrc || undefined}
        icon={<UserOutlined />}
        className="avatar-uploader-preview"
      />
      <div className="avatar-uploader-controls">
        <Space wrap>
          <Upload
            accept="image/jpeg,image/png,image/webp,image/gif"
            showUploadList={false}
            beforeUpload={handleBeforeUpload}
            disabled={processing}
          >
            <Button icon={<UploadOutlined />} loading={processing}>
              {processing ? '处理中' : '上传头像'}
            </Button>
          </Upload>
          {fallback && value !== fallback ? (
            <Button type="link" onClick={() => onChange?.(fallback)} disabled={processing}>
              恢复默认头像
            </Button>
          ) : null}
        </Space>
        <Input
          value={isDataUrl ? '' : value}
          onChange={(event) => onChange?.(event.target.value)}
          placeholder="也可以粘贴头像图片地址"
          allowClear
        />
        <Text type="secondary">
          支持 JPG、PNG、WebP、GIF，文件不超过 2MB；上传后会自动裁剪为正方形。
        </Text>
      </div>
    </div>
  )
}

export default AvatarUploader
