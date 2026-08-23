import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import { FilterProvider } from './context/FilterContext';
import Overview from './pages/Overview';
import OpportunityPerformance from './pages/OpportunityPerformance';
import ApplicationsTrends from './pages/ApplicationsTrends';
import GeographicInsights from './pages/GeographicInsights';
import OutreachAnalysis from './pages/OutreachAnalysis';
import ScholarshipAnalysis from './pages/ScholarshipAnalysis';
import InsightsRecommendations from './pages/InsightsRecommendations';

export default function App() {
  return (
    <FilterProvider>
      <Router>
        <div className="min-h-screen pl-64 flex flex-col w-full max-w-[100vw] overflow-x-hidden min-w-0">
          <Sidebar />
          <main className="w-full flex-1 px-8 lg:px-10 min-w-0 overflow-x-hidden">
            <Routes>
              <Route path="/" element={<Overview />} />
              <Route path="/performance" element={<OpportunityPerformance />} />
              <Route path="/trends" element={<ApplicationsTrends />} />
              <Route path="/geo" element={<GeographicInsights />} />
              <Route path="/outreach-analysis" element={<OutreachAnalysis />} />
              <Route path="/scholarship-analysis" element={<ScholarshipAnalysis />} />
              <Route path="/insights-recommendations" element={<InsightsRecommendations />} />
              {/* Redirect any unknown routes to Overview */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </FilterProvider>
  );
}
