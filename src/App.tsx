import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import Library from './pages/Library';
import BookDetail from './pages/BookDetail';
import Reader from './pages/Reader';
import { useApp } from './AppContext';

const Favorites = lazy(() => import('./pages/Favorites'));
const Progress = lazy(() => import('./pages/Progress'));
const SettingsPage = lazy(() => import('./pages/Settings'));
const Create = lazy(() => import('./pages/Create'));
const Chat = lazy(() => import('./pages/Chat'));

export default function App() {
  const { ready } = useApp();
  if (!ready) return null;
  return (
    <Suspense fallback={null}>
      <Routes>
        <Route path="/libro/:id/leer" element={<Reader />} />
        <Route path="/libro/:id/chat" element={<Chat />} />
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="biblioteca" element={<Library />} />
          <Route path="libro/:id" element={<BookDetail />} />
          <Route path="favoritos" element={<Favorites />} />
          <Route path="progreso" element={<Progress />} />
          <Route path="ajustes" element={<SettingsPage />} />
          <Route path="crear" element={<Create />} />
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
