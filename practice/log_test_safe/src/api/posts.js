import { translatePost } from '../i18n/posts.ru.js'

const API_URL = 'https://jsonplaceholder.typicode.com'

export class ApiError extends Error {
  constructor(message, { field, status } = {}) {
    super(message)
    this.name = 'ApiError'
    this.field = field
    this.status = status
  }
}

async function request(path, options) {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })

  let data
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    throw new ApiError(
      data?.message || `Не удалось выполнить запрос (HTTP ${response.status})`,
      { field: data?.field, status: response.status },
    )
  }

  return data
}

export async function getPosts() {
  const posts = await request('/posts?_limit=10')
  return posts.map(translatePost)
}

export async function getPost(id) {
  const post = translatePost(await request(`/posts/${id}`))
  if (!post || !post.id) {
    throw new ApiError('Пост не найден', { status: 404 })
  }
  return post
}

export function createPost(post) {
  return request('/posts', {
    method: 'POST',
    body: JSON.stringify(post),
  })
}

export function updatePost({ id, ...post }) {
  return request(`/posts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(post),
  })
}

export function deletePost(id) {
  return request(`/posts/${id}`, { method: 'DELETE' })
}
