import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from '@/app/theme';
import { requestPersistentStorage } from '@/services/database/records';
import { Layout } from '@/components/layout/Layout';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { TrainingPage } from '@/features/schulte/TrainingPage';
import { ExercisesPage } from '@/features/exercises/ExercisesPage';
import { StroopPage } from '@/features/stroop/StroopPage';
import { NBackPage } from '@/features/nback/NBackPage';
import { ReactionPage } from '@/features/reaction/ReactionPage';
import { DualPage } from '@/features/dual/DualPage';

const ResultPage = lazy(() =>
  import('@/features/result/ResultPage').then((m) => ({ default: m.ResultPage })),
);
const HistoryPage = lazy(() =>
  import('@/features/history/HistoryPage').then((m) => ({ default: m.HistoryPage })),
);
const SettingsPage = lazy(() =>
  import('@/features/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);

export default function App() {
  useEffect(() => {
    void requestPersistentStorage();
  }, []);

  return (
    <ThemeProvider>
      <BrowserRouter>
        <Suspense fallback={<p className="p-6 text-sm text-muted">加载中…</p>}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<DashboardPage />} />
              <Route path="train" element={<TrainingPage />} />
              <Route path="exercises" element={<ExercisesPage />} />
              <Route path="exercises/stroop" element={<StroopPage />} />
              <Route path="exercises/nback" element={<NBackPage />} />
              <Route path="exercises/reaction" element={<ReactionPage />} />
              <Route path="exercises/dual" element={<DualPage />} />
              <Route path="result/:id" element={<ResultPage />} />
              <Route path="history" element={<HistoryPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </ThemeProvider>
  );
}
