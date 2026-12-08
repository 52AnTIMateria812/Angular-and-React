import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function PostForm({ onAddPost }) {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [author, setAuthor] = useState("");
  const [errors, setErrors] = useState({});

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};

    if (!title.trim()) {
      nextErrors.title = "Введите заголовок.";
    } else if (title.trim().length > 60) {
      nextErrors.title = "Заголовок должен содержать не более 60 символов.";
    }

    if (!text.trim()) {
      nextErrors.text = "Введите текст поста.";
    } else if (text.trim().length < 20) {
      nextErrors.text = "Текст должен содержать не менее 20 символов.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    onAddPost({
      title: title.trim(),
      text: text.trim(),
      author: author.trim() || "Аноним",
    });
    navigate("/");
  }

  return (
    <section className="form-page">
      <div className="page-heading">
        <p className="eyebrow">ВАША ИСТОРИЯ</p>
        <h1>Новая запись</h1>
        <p className="page-description">Расскажите о том, что для вас важно.</p>
      </div>

      <form className="post-form" onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label className="field-label" htmlFor="post-title">Заголовок</label>
          <input
            id="post-title"
            className={`text-input${errors.title ? " input-error" : ""}`}
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "title-error" : "title-help"}
          />
          {errors.title ? (
            <p className="field-error" id="title-error">{errors.title}</p>
          ) : (
            <p className="field-hint" id="title-help">{title.length}/60 символов</p>
          )}
        </div>

        <div className="form-field">
          <label className="field-label" htmlFor="post-text">Текст поста</label>
          <textarea
            id="post-text"
            className={`text-input text-area${errors.text ? " input-error" : ""}`}
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={8}
            aria-invalid={Boolean(errors.text)}
            aria-describedby={errors.text ? "text-error" : "text-help"}
          />
          {errors.text ? (
            <p className="field-error" id="text-error">{errors.text}</p>
          ) : (
            <p className="field-hint" id="text-help">Минимум 20 символов</p>
          )}
        </div>

        <div className="form-field">
          <label className="field-label" htmlFor="post-author">Автор</label>
          <input
            id="post-author"
            className="text-input"
            type="text"
            value={author}
            onChange={(event) => setAuthor(event.target.value)}
            placeholder="Ваше имя"
            autoComplete="name"
          />
          <p className="field-hint">Если оставить поле пустым, пост будет опубликован анонимно.</p>
        </div>

        <button className="button button-primary submit-button" type="submit">
          Опубликовать
        </button>
      </form>
    </section>
  );
}
