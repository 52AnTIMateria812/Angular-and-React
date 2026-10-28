import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createPost } from '../api/posts.js'
import PostForm from '../components/PostForm.jsx'

export default function NewPostPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const createMutation = useMutation({
    mutationFn: createPost,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['posts'] })
      navigate('/posts')
    },
  })

  return (
    <section className="form-page">
      <Link className="back-link" to="/posts">← Все посты</Link>
      <div className="page-heading compact-heading">
        <div>
          <p className="eyebrow">НОВАЯ ПУБЛИКАЦИЯ</p>
          <h1>Создать пост</h1>
          <p className="page-subtitle">Заполните детали будущей публикации.</p>
        </div>
      </div>
      <PostForm
        onSubmit={(values) => createMutation.mutateAsync(values)}
        isSaving={createMutation.isPending}
      />
    </section>
  )
}
