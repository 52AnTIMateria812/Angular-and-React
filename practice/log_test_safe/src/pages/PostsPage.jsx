import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deletePost, getPosts } from '../api/posts.js'

export default function PostsPage() {
  const queryClient = useQueryClient()
  const [deleteError, setDeleteError] = useState('')
  const {
    data: posts,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useQuery({ queryKey: ['posts'], queryFn: getPosts })

  const deleteMutation = useMutation({
    mutationFn: deletePost,
    onMutate: async (id) => {
      setDeleteError('')
      await queryClient.cancelQueries({ queryKey: ['posts'] })
      const previous = queryClient.getQueryData(['posts'])
      queryClient.setQueryData(['posts'], (current) =>
        current?.filter((post) => post.id !== id),
      )
      return { previous }
    },
    onError: (error, _id, context) => {
      if (context?.previous) {
        queryClient.setQueryData(['posts'], context.previous)
      }
      setDeleteError(error.message)
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['posts'] }),
  })

  if (isLoading) {
    return <p className="page-message" role="status">Загрузка...</p>
  }

  if (isError) {
    return (
      <section className="page-message error-panel">
        <h1>Не удалось загрузить посты</h1>
        <p>Проверьте подключение и попробуйте ещё раз.</p>
        <button className="button button-primary" onClick={() => refetch()}>
          Повторить
        </button>
      </section>
    )
  }

  return (
    <section>
      <div className="page-heading">
        <div>
          <p className="eyebrow">ВАША БИБЛИОТЕКА</p>
          <h1>Все посты</h1>
          <p className="page-subtitle">Идеи, истории и заметки в одном месте.</p>
        </div>
        <Link className="button button-primary" to="/posts/new">
          <span aria-hidden="true">＋</span> Создать пост
        </Link>
      </div>

      {deleteError && (
        <p className="form-error" role="alert">
          Не удалось удалить пост: {deleteError}
        </p>
      )}
      {isFetching && <p className="refresh-indicator">Обновляем список...</p>}

      <div className="posts-list">
        {posts?.map((post, index) => (
          <article className="post-card" key={post.id}>
            <div className="post-number">{String(index + 1).padStart(2, '0')}</div>
            <div className="post-card-content">
              <Link className="post-title" to={`/posts/${post.id}`}>
                {post.title}
              </Link>
              <p className="post-excerpt">{post.body}</p>
              <span className="post-meta">Автор {post.userId}</span>
            </div>
            <div className="post-actions">
              <Link
                className="button button-quiet"
                to={`/posts/${post.id}/edit`}
                aria-label={`Редактировать: ${post.title}`}
              >
                Редактировать
              </Link>
              <button
                className="button button-danger"
                onClick={() => deleteMutation.mutate(post.id)}
                disabled={deleteMutation.isPending}
                aria-label={`Удалить: ${post.title}`}
              >
                {deleteMutation.isPending &&
                deleteMutation.variables === post.id
                  ? 'Удаление...'
                  : 'Удалить'}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
