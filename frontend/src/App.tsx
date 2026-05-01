import { Routes, Route, Navigate } from 'react-router-dom'
import { Box } from '@mui/material'
import Layout from './components/common/Layout/Layout'
import LoginPage from './pages/Login/LoginPage'
import RegisterPage from './pages/Register/RegisterPage'
import DashboardPage from './pages/Dashboard/DashboardPage'
import StrategiesPage from './pages/Strategy/StrategiesPage'
import StrategyDetailPage from './pages/Strategy/StrategyDetailPage'
import OKRPage from './pages/OKR/OKRPage'
import OKRDetailPage from './pages/OKR/OKRDetailPage'
import SystemsPage from './pages/System/SystemsPage'
import SystemDetailPage from './pages/System/SystemDetailPage'
import KPIsPage from './pages/KPI/KPIsPage'
import KPIDetailPage from './pages/KPI/KPIDetailPage'
import TeamsPage from './pages/Team/TeamsPage'
import TeamDetailPage from './pages/Team/TeamDetailPage'
import RetrospectivesPage from './pages/Retrospective/RetrospectivesPage'
import RetrospectiveDetailPage from './pages/Retrospective/RetrospectiveDetailPage'
import UserResearchesPage from './pages/UserResearch/UserResearchesPage'
import UserResearchDetailPage from './pages/UserResearch/UserResearchDetailPage'
import IssuesPage from './pages/Issue/IssuesPage'
import WorkstreamsPage from './pages/Workstream/WorkstreamsPage'
import WorkstreamDetailPage from './pages/Workstream/WorkstreamDetailPage'
import DecisionsPage from './pages/Decision/DecisionsPage'
import DecisionDetailPage from './pages/Decision/DecisionDetailPage'
import DependenciesPage from './pages/Dependency/DependenciesPage'
import MetricsPage from './pages/Metrics/MetricsPage'
import RoadmapPage from './pages/Roadmap/RoadmapPage'
import ReportsPage from './pages/Report/ReportsPage'
import NotificationsPage from './pages/Notification/NotificationsPage'
import { AIAssistantPage } from './pages/AIAssistantPage'
import InitiativesPage from './pages/Initiative/InitiativesPage'
import InitiativeDetailPage from './pages/Initiative/InitiativeDetailPage'
import EpicDetailPage from './pages/Initiative/EpicDetailPage'
import { useAuthStore } from './store/auth/authStore'

function App() {
  const { isAuthenticated } = useAuthStore()

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected routes */}
        <Route
          path="/"
          element={
            isAuthenticated ? (
              <Layout />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="strategies" element={<StrategiesPage />} />
          <Route path="strategies/:id" element={<StrategyDetailPage />} />
          <Route path="okrs" element={<OKRPage />} />
          <Route path="okrs/:id" element={<OKRDetailPage />} />
          <Route path="systems" element={<SystemsPage />} />
          <Route path="systems/:id" element={<SystemDetailPage />} />
          <Route path="kpis" element={<KPIsPage />} />
          <Route path="kpis/:id" element={<KPIDetailPage />} />
          <Route path="teams" element={<TeamsPage />} />
          <Route path="teams/:id" element={<TeamDetailPage />} />
          <Route path="retrospectives" element={<RetrospectivesPage />} />
          <Route path="retrospectives/:id" element={<RetrospectiveDetailPage />} />
          <Route path="user-researches" element={<UserResearchesPage />} />
          <Route path="user-researches/:id" element={<UserResearchDetailPage />} />
          <Route path="issues" element={<IssuesPage />} />
          <Route path="workstreams" element={<WorkstreamsPage />} />
          <Route path="workstreams/:id" element={<WorkstreamDetailPage />} />
          <Route path="decisions" element={<DecisionsPage />} />
          <Route path="decisions/:id" element={<DecisionDetailPage />} />
          <Route path="dependencies" element={<DependenciesPage />} />
          <Route path="metrics" element={<MetricsPage />} />
          <Route path="roadmap" element={<RoadmapPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="initiatives" element={<InitiativesPage />} />
          <Route path="initiatives/:id" element={<InitiativeDetailPage />} />
          <Route path="epics/:id" element={<EpicDetailPage />} />
          <Route path="ai-assistant" element={<AIAssistantPage />} />
          {/* Add more routes as needed */}
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Box>
  )
}

export default App
