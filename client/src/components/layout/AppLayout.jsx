import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { LoadingBlock } from '../ui';
import { Sidebar } from './Sidebar';

export function AppLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main">
        <Suspense fallback={<LoadingBlock label="Loading page…" />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
