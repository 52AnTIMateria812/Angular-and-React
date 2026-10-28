import { useFieldArray, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { defaultPostValues, postSchema } from '../schemas/postSchema.js'

export default function PostForm({
  initialData,
  onSubmit,
  isEdit = false,
  isSaving = false,
}) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isValid, isSubmitting, isDirty },
  } = useForm({
    mode: 'onChange',
    resolver: zodResolver(postSchema),
    defaultValues: initialData ?? defaultPostValues,
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'tags' })
  const isDisabled =
    !isValid || isSubmitting || isSaving || (isEdit && !isDirty)

  const submitForm = async (values) => {
    try {
      await onSubmit(values)
    } catch (error) {
      if (error?.field && ['title', 'body', 'userId', 'tags', 'status', 'publishDate'].includes(error.field)) {
        setError(error.field, {
          type: 'server',
          message: error.message || 'Проверьте это поле',
        })
      } else {
        setError('root.serverError', {
          type: 'server',
          message: error?.message || 'Не удалось сохранить пост',
        })
      }
    }
  }

  return (
    <form className="form-card" onSubmit={handleSubmit(submitForm)} noValidate>
      <label className="form-field">
        <span>Заголовок</span>
        <input
          {...register('title')}
          placeholder="Например, заметки о путешествии"
          aria-invalid={Boolean(errors.title)}
        />
        {errors.title && <small className="field-error">{errors.title.message}</small>}
      </label>

      <label className="form-field">
        <span>Текст поста</span>
        <textarea
          {...register('body')}
          rows={7}
          placeholder="Расскажите, о чём ваш пост..."
          aria-invalid={Boolean(errors.body)}
        />
        {errors.body && <small className="field-error">{errors.body.message}</small>}
      </label>

      <div className="form-grid">
        <label className="form-field">
          <span>ID автора</span>
          <input
            type="number"
            min="1"
            {...register('userId')}
            aria-invalid={Boolean(errors.userId)}
          />
          {errors.userId && (
            <small className="field-error">{errors.userId.message}</small>
          )}
        </label>
        <label className="form-field">
          <span>Статус</span>
          <select {...register('status')} aria-invalid={Boolean(errors.status)}>
            <option value="draft">Черновик</option>
            <option value="published">Опубликован</option>
          </select>
          {errors.status && (
            <small className="field-error">{errors.status.message}</small>
          )}
        </label>
        <label className="form-field">
          <span>Дата публикации</span>
          <input
            type="date"
            {...register('publishDate')}
            aria-invalid={Boolean(errors.publishDate)}
          />
          {errors.publishDate && (
            <small className="field-error">{errors.publishDate.message}</small>
          )}
        </label>
      </div>

      <fieldset className="tags-fieldset">
        <legend>Теги</legend>
        <div className="tags-list">
          {fields.map((field, index) => (
            <div className="tag-row" key={field.id}>
              <label className="form-field tag-input">
                <span className="visually-hidden">Тег {index + 1}</span>
                <input
                  {...register(`tags.${index}.value`)}
                  placeholder="Например, новости"
                  aria-invalid={Boolean(errors.tags?.[index]?.value)}
                />
                {errors.tags?.[index]?.value && (
                  <small className="field-error">
                    {errors.tags[index].value.message}
                  </small>
                )}
              </label>
              <button
                className="button button-quiet"
                type="button"
                onClick={() => remove(index)}
                aria-label={`Удалить тег ${index + 1}`}
              >
                Удалить
              </button>
            </div>
          ))}
        </div>
        {(errors.tags?.root || errors.tags?.message) && (
          <small className="field-error">
            {errors.tags.root?.message || errors.tags.message}
          </small>
        )}
        <button
          className="button button-secondary add-tag-button"
          type="button"
          onClick={() =>           append({ value: '' })}
          disabled={fields.length >= 5}
        >
          + Добавить тег
        </button>
      </fieldset>

      {errors.root?.serverError && (
        <p className="form-error" role="alert">
          {errors.root.serverError.message}
        </p>
      )}

      <div className="form-actions">
        <button className="button button-primary" type="submit" disabled={isDisabled}>
          {isSaving || isSubmitting
            ? 'Сохранение...'
            : isEdit
              ? 'Сохранить изменения'
              : 'Создать пост'}
        </button>
      </div>
    </form>
  )
}
