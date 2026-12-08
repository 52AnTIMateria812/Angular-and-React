import React, { useState } from "react";
import { Link, Route, Routes } from "react-router-dom";
import PostDetail from "./components/PostDetail.jsx";
import PostForm from "./components/PostForm.jsx";
import PostList from "./components/PostList.jsx";

const initialPosts = [
  {
    id: 1,
    title: "Почему важно иногда замедлиться",
    text: "В насыщенном ритме легко забыть о простых вещах. Небольшая пауза помогает заметить, что происходит вокруг, восстановить силы и выбрать следующий шаг осознанно.",
    author: "Анна Смирнова",
  },
  {
    id: 2,
    title: "Мой первый огород на балконе",
    text: "Этой весной я решила вырастить зелень прямо в городской квартире. Начала с базилика, петрушки и мяты, а теперь каждый завтрак стал немного ароматнее.",
    author: "Илья Кузнецов",
  },
  {
    id: 3,
    title: "Книги, к которым хочется возвращаться",
    text: "Некоторые книги читаешь один раз, а некоторые становятся добрыми знакомыми. Собрала несколько историй, которые каждый раз открываются по-новому.",
    author: "Мария Волкова",
  },
  {
    id: 4,
    title: "Прогулка по старому городу",
    text: "В прошлые выходные я оставила телефон в кармане и отправилась исследовать тихие улицы центра. За пару часов нашла уютную кофейню и несколько красивых двориков.",
    author: "Денис Орлов",
  },
  {
    id: 5,
    title: "Как я учусь готовить хлеб",
    text: "Домашний хлеб требует терпения, но запах свежей буханки того стоит. Рассказываю о первых попытках, удачах и уроках, которые я вынесла из этого процесса.",
    author: "Екатерина Белова",
  },
  {
    id: 6,
    title: "Маленькие привычки для большого дня",
    text: "Необязательно менять всю жизнь за один день. Иногда достаточно подготовить список дел вечером, выпить стакан воды утром и уделить несколько минут тишине.",
    author: "Алексей Морозов",
  },
];

export default function App() {
  const [posts, setPosts] = useState(initialPosts);

  function addPost(post) {
    setPosts((currentPosts) => [
      { ...post, id: Date.now() },
      ...currentPosts,
    ]);
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" to="/">
            <span className="brand-mark" aria-hidden="true">Б</span>
            <span>Блог</span>
          </Link>
          <Link className="button button-primary header-action" to="/new">
            Написать пост
          </Link>
        </div>
      </header>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<PostList posts={posts} />} />
          <Route path="/post/:id" element={<PostDetail posts={posts} />} />
          <Route
            path="/new"
            element={<PostForm onAddPost={addPost} />}
          />
          <Route path="*" element={<p className="empty-state">Страница не найдена</p>} />
        </Routes>
      </main>

      <footer className="site-footer">Истории, которыми хочется поделиться</footer>
    </div>
  );
}
