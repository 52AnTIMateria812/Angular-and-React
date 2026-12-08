import React from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

export default function PostDetail({ posts }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const post = posts.find((item) => String(item.id) === id);

  if (!post) {
    return (
      <section className="detail-page">
        <button className="text-button back-button" onClick={() => navigate(-1)}>
          ← Назад
        </button>
        <p className="empty-state">Пост не найден</p>
        <Link className="button button-secondary" to="/">К списку постов</Link>
      </section>
    );
  }

  return (
    <article className="detail-page">
      <button className="text-button back-button" onClick={() => navigate(-1)}>
        ← Назад
      </button>
      <div className="detail-card">
        <p className="eyebrow">ЗАПИСЬ</p>
        <h1>{post.title}</h1>
        <p className="detail-author">Автор: {post.author.trim() || "Аноним"}</p>
        <div className="detail-divider" />
        <p className="detail-text">{post.text}</p>
      </div>
    </article>
  );
}
