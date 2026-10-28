import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deletePost, getPost } from '../api/posts.js'
import { toPostFormValues } from '../schemas/postSchema.js'

export default function PostDetailPage() {
  const { id } = useParams()
  const postId = Number(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const postQuery = useQuery({
    queryKey: ['posts', postId],
    queryFn: () => getPost(postId),
    enabled: Number.isInteger(postId) && postId > 0,
  })
  const deleteMutation = useMutation({
    mutationFn: deletePost,
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: ['posts', postId] })
      await queryClient.invalidateQueries({ queryKey: ['posts'] })
      navigate('/posts')
    },
  })

  if (!Number.isInteger(postId) || postId < 1 || postQuery.isError) {
    return (
      <section className="page-message error-panel">
        <h1>Пост не найден</h1>
        <p>Возможно, публикация была удалена или адрес указан неверно.</p>
        <Link className="button button-secondary" to="/posts">Вернуться к списку</Link>
      </section>
    )
  }

  if (postQuery.isLoading) {
    return <p className="page-message" role="status">Загрузка...</p>
  }

  const post = postQuery.data
  const formValues = toPostFormValues(post)

  return (
    <article className="detail-page">
      <Link className="back-link" to="/posts">← Все посты</Link>
      <div className="detail-card">
        <div className="detail-topline">
          <span className="status-pill">{formValues.status === 'draft' ? 'Черновик' : 'Опубликован'}</span>
          <span className="post-meta">Автор {post.userId} · {formValues.publishDate}</span>
        </div>
        <h1>{post.title}</h1>
        <p className="detail-body">{post.body}</p>
        <div className="tag-chips">
          {formValues.tags.map(({ value }) => (
            <span className="tag-chip" key={value}>{value}</span>
          ))}
        </div>
        <div className="detail-actions">
          <Link className="button button-primary" to={`/posts/${postId}/edit`}>
            Редактировать
          </Link>
          <button
            className="button button-danger"
            onClick={() => deleteMutation.mutate(postId)}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? 'Удаление...' : 'Удалить пост'}
          </button>
        </div>
        {deleteMutation.isError && (
          <p className="form-error" role="alert">
            Не удалось удалить пост: {deleteMutation.error.message}
          </p>
        )}
      </div>
    </article>
  )
}
