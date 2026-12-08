import React, { useState } from "react";
import { Link } from "react-router-dom";
import SearchBar from "./SearchBar.jsx";

export default function PostList({ posts }) {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLocaleLowerCase("ru");
  const filteredPosts = normalizedQuery.length < 2
    ? posts
    : posts.filter((post) =>
        post.title.toLocaleLowerCase("ru").includes(normalizedQuery),
      );

  return (
    <section className="page-section">
      <div className="page-heading">
        <p className="eyebrow">ЛИЧНЫЕ ИСТОРИИ</p>
        <h1>Свежие записи</h1>
        <p className="page-description">
          Мысли, открытия и моменты, которыми делятся авторы.
        </p>
      </div>

      <SearchBar value={query} onChange={setQuery} />

      {filteredPosts.length === 0 ? (
        <p className="empty-state">Постов не найдено</p>
      ) : (
        <div className="post-grid">
          {filteredPosts.map((post) => (
            <article className="post-card" key={post.id}>
              <p className="post-card-kicker">ЗАПИСЬ</p>
              <h2>
                <Link to={`/post/${post.id}`}>{post.title}</Link>
              </h2>
              <p className="post-excerpt">{post.text}</p>
              <div className="post-card-footer">
                <span className="avatar" aria-hidden="true">
                  {post.author.trim().charAt(0) || "А"}
                </span>
                <span>{post.author.trim() || "Аноним"}</span>
                <Link className="read-link" to={`/post/${post.id}`}>
                  Читать <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
