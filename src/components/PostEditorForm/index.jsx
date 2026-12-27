import { useRef, useState } from 'react'
import { App, Button, Form, Input, Select, Space } from 'antd'
import { SendOutlined } from '@ant-design/icons'
import { postCategories } from '../../api/mockData'
import { usePosts } from '../../context/PostsContext'
import { createPostImageToken, prunePostImages } from '../../utils/postImages'
import PostImageUploader from '../PostImageUploader'

const { TextArea } = Input

// 文章发布 / 编辑共用的表单：统一处理图片插入、图片移除和正文内容
function PostEditorForm({
  initialValues = {},
  onSubmit,
  onCancel,
  submitText = '发布文章',
  submitIcon = <SendOutlined />,
  contentRows = 16,
}) {
  const [form] = Form.useForm()
  const { message } = App.useApp()
  const { posts } = usePosts()
  const [images, setImages] = useState(() => initialValues.images ?? [])
  const [submitting, setSubmitting] = useState(false)
  const textareaRef = useRef(null)
  const cursorRef = useRef(null)

  // 汇总现有标签作为输入建议，同时允许输入新标签
  const tagOptions = Array.from(new Set(posts.flatMap((item) => item.tags ?? []))).map(
    (tag) => ({ label: tag, value: tag }),
  )

  const handleContentSelect = (event) => {
    cursorRef.current = {
      start: event.target.selectionStart,
      end: event.target.selectionEnd,
    }
  }

  const handleAddImage = (image) => {
    const content = form.getFieldValue('content') ?? ''
    const textarea = textareaRef.current?.nativeElement
    const selection = cursorRef.current ?? {
      start: textarea?.selectionStart ?? content.length,
      end: textarea?.selectionEnd ?? content.length,
    }
    const start = Math.max(0, Math.min(selection.start, content.length))
    const end = Math.max(start, Math.min(selection.end, content.length))
    const before = content.slice(0, start)
    const after = content.slice(end)
    const leading = before && !before.endsWith('\n') ? '\n' : ''
    const trailing = after && !after.startsWith('\n') ? '\n' : ''
    const token = createPostImageToken(image.id)
    const inserted = `${leading}${token}${trailing}`
    const nextContent = `${before}${inserted}${after}`
    const nextCursor = before.length + inserted.length

    form.setFieldValue('content', nextContent)
    setImages((current) => [...current, image])
    cursorRef.current = { start: nextCursor, end: nextCursor }

    requestAnimationFrame(() => {
      const textareaElement = textareaRef.current?.nativeElement
      if (textareaElement && typeof textareaElement.setSelectionRange === 'function') {
        textareaElement.focus()
        textareaElement.setSelectionRange(nextCursor, nextCursor)
      }
    })
  }

  const handleRemoveImage = (id) => {
    const token = createPostImageToken(id)
    const content = form.getFieldValue('content') ?? ''
    const nextContent = content.split(token).join('').replace(/\n{3,}/g, '\n\n')
    form.setFieldValue('content', nextContent)
    setImages((current) => current.filter((image) => image.id !== id))
    message.success('图片已移除')
  }

  const handleFinish = async (values) => {
    if (submitting) return
    const content = values.content ?? ''
    setSubmitting(true)
    try {
      await onSubmit?.({
        ...values,
        content,
        images: prunePostImages(images, content),
      })
    } catch (error) {
      message.error(error?.message || '提交失败，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Form
      autoComplete="off"
      form={form}
      initialValues={initialValues}
      layout="vertical"
      onFinish={handleFinish}
    >
      <Form.Item
        label="标题"
        name="title"
        rules={[
          { required: true, whitespace: true, message: '请输入文章标题' },
          { max: 60, message: '标题不能超过 60 个字符' },
        ]}
      >
        <Input placeholder="请输入文章标题" maxLength={60} showCount />
      </Form.Item>

      <Form.Item
        label="分类"
        name="category"
        rules={[{ required: true, message: '请选择文章分类' }]}
      >
        <Select placeholder="请选择文章分类" options={postCategories} />
      </Form.Item>

      <Form.Item
        label="标签"
        name="tags"
        rules={[
          { required: true, type: 'array', min: 1, message: '请至少添加一个标签' },
        ]}
        extra="可直接输入自定义标签，按回车或逗号确认；也可以选择已有标签"
      >
        <Select
          mode="tags"
          placeholder="输入自定义标签后按回车添加"
          options={tagOptions}
          tokenSeparators={[',', '，']}
          maxTagCount="responsive"
        />
      </Form.Item>

      <Form.Item
        label="摘要"
        name="summary"
        rules={[{ max: 200, message: '摘要不能超过 200 个字符' }]}
        extra="留空时自动摘取正文第一句话作为摘要"
      >
        <TextArea
          rows={3}
          placeholder="用一两句话概括文章内容"
          maxLength={200}
          showCount
        />
      </Form.Item>

      <Form.Item
        label="正文"
        name="content"
        rules={[{ required: true, whitespace: true, message: '请输入文章正文' }]}
        extra="图片会插入到正文当前光标位置，段落之间用空行分隔"
      >
        <TextArea
          ref={textareaRef}
          rows={contentRows}
          placeholder="请输入文章正文，段落之间用空行分隔"
          onSelect={handleContentSelect}
        />
      </Form.Item>

      <Form.Item
        label="正文配图"
        extra="点击“添加图片”后可选择本地图片；点击缩略图可预览，点击删除按钮可同时从正文移除。"
      >
        <PostImageUploader
          images={images}
          onAdd={handleAddImage}
          onRemove={handleRemoveImage}
        />
      </Form.Item>

      <Space wrap>
        <Button
          type="primary"
          htmlType="submit"
          icon={submitIcon}
          loading={submitting}
        >
          {submitText}
        </Button>
        <Button onClick={onCancel} disabled={submitting}>
          取消
        </Button>
      </Space>
    </Form>
  )
}

export default PostEditorForm
