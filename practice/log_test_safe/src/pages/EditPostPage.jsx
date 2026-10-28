import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getPost, updatePost } from '../api/posts.js'
import PostForm from '../components/PostForm.jsx'
import { toPostFormValues } from '../schemas/postSchema.js'

export default function EditPostPage() {
  const { id } = useParams()
  const postId = Number(id)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const postQuery = useQuery({
    queryKey: ['posts', postId],
    queryFn: () => getPost(postId),
    enabled: Number.isInteger(postId) && postId > 0,
  })
  const updateMutation = useMutation({
    mutationFn: updatePost,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['posts'] })
      navigate('/posts')
    },
  })

  if (!Number.isInteger(postId) || postId < 1 || postQuery.isError) {
    return (
      <section className="page-message error-panel">
        <h1>Пост не найден</h1>
        <Link className="button button-secondary" to="/posts">Вернуться к списку</Link>
      </section>
    )
  }

  if (postQuery.isLoading) {
    return <p className="page-message" role="status">Загрузка...</p>
  }

  return (
    <section className="form-page">
      <Link className="back-link" to={`/posts/${postId}`}>← К посту</Link>
      <div className="page-heading compact-heading">
        <div>
          <p className="eyebrow">РЕДАКТИРОВАНИЕ</p>
          <h1>Изменить пост</h1>
          <p className="page-subtitle">Обновите содержимое публикации.</p>
        </div>
      </div>
      <PostForm
        initialData={toPostFormValues(postQuery.data)}
        isEdit
        isSaving={updateMutation.isPending}
        onSubmit={(values) =>
          updateMutation.mutateAsync({ id: postId, ...values })
        }
      />
    </section>
  )
}
