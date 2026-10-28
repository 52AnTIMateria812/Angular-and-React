import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import PostsPage from './pages/PostsPage.jsx'
import NewPostPage from './pages/NewPostPage.jsx'
import EditPostPage from './pages/EditPostPage.jsx'
import PostDetailPage from './pages/PostDetailPage.jsx'

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="site-header">
          <a className="brand" href="/posts" aria-label="Блог — на главную">
            <span className="brand-mark">Б</span>
            <span>Блог</span>
          </a>
          <span className="header-note">Каталог публикаций</span>
        </header>
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Navigate to="/posts" replace />} />
            <Route path="/posts" element={<PostsPage />} />
            <Route path="/posts/new" element={<NewPostPage />} />
            <Route path="/posts/:id/edit" element={<EditPostPage />} />
            <Route path="/posts/:id" element={<PostDetailPage />} />
            <Route path="*" element={<Navigate to="/posts" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
