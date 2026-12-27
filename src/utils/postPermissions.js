// 文章权限与展示相关的纯函数工具

// 判断当前登录用户是否可以编辑或撤回指定文章：管理员可管理全部，普通用户仅限自己的文章
export function canManagePost(post, user) {
  if (!post || !user) return false
  if (user.role === 'admin') return true
  if (post.authorId) return post.authorId === user.id
  return [user.username, user.nickname, user.name].filter(Boolean).includes(post.author)
}

// 修改记录中展示的用户名称，优先使用昵称
export function getEditorDisplayName(user) {
  return user?.nickname || user?.name || user?.username || '未知用户'
}
