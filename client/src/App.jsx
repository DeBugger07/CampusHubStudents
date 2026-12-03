import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { ToastProvider } from './components/ui';
import { UnitRoute } from './app/UnitRoute';

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<UnitRoute slug="dashboard" />} />
            <Route path=":slug" element={<UnitRoute />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}
