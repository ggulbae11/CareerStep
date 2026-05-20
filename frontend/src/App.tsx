import { Routes, Route, Link, useLocation } from "react-router-dom";
import ResumeInputPage from "./pages/ResumeInputPage";
import ResumeManagePage from "./pages/ResumeManagePage";
import CrawlingSettingsPage from "./pages/CrawlingSettingsPage";
import AnalysisProgressPage from "./pages/AnalysisProgressPage";
import RecommendationListPage from "./pages/RecommendationListPage";
import JobDetailPage from "./pages/JobDetailPage";
import SkillGapPage from "./pages/SkillGapPage";
import SavedJobsPage from "./pages/SavedJobsPage";

const NAV_ITEMS = [
  { path: "/", label: "이력서 입력" },
  { path: "/resumes", label: "이력서 관리" },
  { path: "/crawling", label: "채용공고 수집" },
  { path: "/recommendations", label: "추천 결과" },
  { path: "/saved", label: "저장한 공고" },
];

export default function App() {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col">
      {/* 헤더 */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold text-blue-600">CareerStep</span>
            <span className="text-xs text-gray-500 hidden sm:block">AI 채용 서포트 에이전트</span>
          </Link>
          <nav className="flex gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === item.path
                    ? "bg-blue-50 text-blue-600"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {/* 본문 */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        <Routes>
          <Route path="/" element={<ResumeInputPage />} />
          <Route path="/resumes" element={<ResumeManagePage />} />
          <Route path="/crawling" element={<CrawlingSettingsPage />} />
          <Route path="/progress/:taskId" element={<AnalysisProgressPage />} />
          <Route path="/recommendations" element={<RecommendationListPage />} />
          <Route path="/jobs/:jobId" element={<JobDetailPage />} />
          <Route path="/skill-gap/:jobId" element={<SkillGapPage />} />
          <Route path="/saved" element={<SavedJobsPage />} />
        </Routes>
      </main>

      {/* 푸터 */}
      <footer className="border-t border-gray-200 bg-white py-4 text-center text-xs text-gray-400">
        CareerStep &copy; 2026 — AI 기반 개인 맞춤형 채용 서포트
      </footer>
    </div>
  );
}
