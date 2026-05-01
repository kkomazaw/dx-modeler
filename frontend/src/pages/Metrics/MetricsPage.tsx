import { useState, useEffect } from 'react'
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CircularProgress,
  Alert,
  Paper,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  LinearProgress,
} from '@mui/material'
import {
  Assessment,
  TrendingUp,
  Speed,
  HealthAndSafety,
  WorkOutline,
  CheckCircle,
  Block as BlockIcon,
  Warning,
  People,
  AccountTree,
} from '@mui/icons-material'
import { metricsApi } from '@/services/metricsApi'
import type { DashboardMetrics, Metric, MetricCategory } from '@/types/metrics'
import { useAuthStore } from '@/store/auth/authStore'
import MetricCard from '@/components/metrics/MetricCard'

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props
  return (
    <div hidden={value !== index} {...other}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  )
}

const StatCard = ({
  title,
  value,
  subtitle,
  icon,
  color = 'primary.main',
  progress,
}: {
  title: string
  value: string | number
  subtitle?: string
  icon: React.ReactNode
  color?: string
  progress?: number
}) => (
  <Card sx={{ height: '100%' }}>
    <CardContent>
      <Box display="flex" alignItems="center" mb={2}>
        <Box sx={{ mr: 2, color }}>{icon}</Box>
        <Typography variant="h6">{title}</Typography>
      </Box>
      <Typography variant="h3" color={color} gutterBottom>
        {value}
      </Typography>
      {subtitle && (
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      )}
      {progress !== undefined && (
        <Box sx={{ mt: 2 }}>
          <Box display="flex" justifyContent="space-between" mb={0.5}>
            <Typography variant="caption" color="text.secondary">
              Progress
            </Typography>
            <Typography variant="caption" fontWeight="bold">
              {progress.toFixed(1)}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={progress}
            color={progress >= 75 ? 'success' : progress >= 50 ? 'primary' : 'warning'}
            sx={{ height: 6, borderRadius: 3 }}
          />
        </Box>
      )}
    </CardContent>
  </Card>
)

export default function MetricsPage() {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [tabValue, setTabValue] = useState(0)
  const [dashboardMetrics, setDashboardMetrics] = useState<DashboardMetrics | null>(null)
  const [customMetrics, setCustomMetrics] = useState<Metric[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [filterCategory, setFilterCategory] = useState<string>('all')

  useEffect(() => {
    if (organizationId) {
      loadMetrics()
    }
  }, [organizationId, filterCategory])

  const loadMetrics = async () => {
    try {
      setLoading(true)
      setError(null)

      const [dashboardData, customData] = await Promise.all([
        metricsApi.getDashboardMetrics(organizationId),
        metricsApi.listMetrics({
          organization_id: organizationId,
          ...(filterCategory !== 'all' && { category: filterCategory as MetricCategory }),
        }),
      ])

      setDashboardMetrics(dashboardData)
      setCustomMetrics(customData.metrics)
    } catch (err: any) {
      setError(err.message || 'Failed to load metrics')
    } finally {
      setLoading(false)
    }
  }

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue)
  }

  if (loading && !dashboardMetrics) {
    return (
      <Container maxWidth="xl">
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    )
  }

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Metrics & Analytics
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Comprehensive metrics and performance indicators across your organization
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="Overview" />
          <Tab label="Delivery" />
          <Tab label="Quality & Health" />
          <Tab label="Custom Metrics" />
        </Tabs>
      </Box>

      {/* Overview Tab */}
      <TabPanel value={tabValue} index={0}>
        {dashboardMetrics && (
          <Grid container spacing={3}>
            {/* Strategy & OKRs */}
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Strategy & Objectives
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Active Strategies"
                value={dashboardMetrics.active_strategies}
                subtitle={`${dashboardMetrics.total_strategies} total`}
                icon={<AccountTree fontSize="large" />}
                color="primary.main"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Active OKRs"
                value={dashboardMetrics.active_okrs}
                subtitle={`${dashboardMetrics.total_okrs} total`}
                icon={<Assessment fontSize="large" />}
                color="success.main"
                progress={dashboardMetrics.okr_completion_rate}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="OKR Completion"
                value={`${dashboardMetrics.okr_completion_rate.toFixed(1)}%`}
                icon={<CheckCircle fontSize="large" />}
                color="success.main"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Health Score"
                value={`${dashboardMetrics.overall_health_score.toFixed(1)}/100`}
                icon={<HealthAndSafety fontSize="large" />}
                color={
                  dashboardMetrics.overall_health_score >= 80 ? 'success.main' :
                  dashboardMetrics.overall_health_score >= 60 ? 'warning.main' :
                  'error.main'
                }
                progress={dashboardMetrics.overall_health_score}
              />
            </Grid>

            {/* Delivery Metrics */}
            <Grid item xs={12} sx={{ mt: 2 }}>
              <Typography variant="h6" gutterBottom>
                Delivery Performance
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Active Initiatives"
                value={dashboardMetrics.active_initiatives}
                subtitle={`${dashboardMetrics.total_initiatives} total`}
                icon={<WorkOutline fontSize="large" />}
                color="primary.main"
                progress={dashboardMetrics.average_initiative_progress}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Initiative Progress"
                value={`${dashboardMetrics.average_initiative_progress.toFixed(1)}%`}
                icon={<TrendingUp fontSize="large" />}
                color="info.main"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="User Stories"
                value={`${dashboardMetrics.completed_user_stories}/${dashboardMetrics.total_user_stories}`}
                subtitle={`${dashboardMetrics.story_completion_rate.toFixed(1)}% complete`}
                icon={<WorkOutline fontSize="large" />}
                color="primary.main"
                progress={dashboardMetrics.story_completion_rate}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Delivery Velocity"
                value={dashboardMetrics.delivery_velocity.toFixed(1)}
                icon={<Speed fontSize="large" />}
                color="success.main"
              />
            </Grid>

            {/* Risks & Blockers */}
            <Grid item xs={12} sx={{ mt: 2 }}>
              <Typography variant="h6" gutterBottom>
                Risks & Blockers
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Open Blockers"
                value={dashboardMetrics.open_blockers}
                subtitle={`${dashboardMetrics.critical_blockers} critical`}
                icon={<BlockIcon fontSize="large" />}
                color={dashboardMetrics.critical_blockers > 0 ? 'error.main' : 'warning.main'}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Open Issues"
                value={dashboardMetrics.open_issues}
                subtitle={`${dashboardMetrics.critical_issues} critical`}
                icon={<Warning fontSize="large" />}
                color={dashboardMetrics.critical_issues > 0 ? 'error.main' : 'warning.main'}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="High Risks"
                value={dashboardMetrics.high_risks}
                subtitle={`${dashboardMetrics.total_risks} total risks`}
                icon={<Warning fontSize="large" />}
                color="error.main"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <StatCard
                title="Broken Dependencies"
                value={dashboardMetrics.broken_dependencies}
                subtitle={`${dashboardMetrics.total_dependencies} total`}
                icon={<BlockIcon fontSize="large" />}
                color={dashboardMetrics.broken_dependencies > 0 ? 'error.main' : 'success.main'}
              />
            </Grid>

            {/* Team Metrics */}
            <Grid item xs={12} sx={{ mt: 2 }}>
              <Typography variant="h6" gutterBottom>
                Team & Resources
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <StatCard
                title="Active Teams"
                value={dashboardMetrics.total_teams}
                subtitle={`${dashboardMetrics.total_team_members} total members`}
                icon={<People fontSize="large" />}
                color="info.main"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <StatCard
                title="Team Utilization"
                value={`${dashboardMetrics.team_utilization_rate.toFixed(1)}%`}
                icon={<People fontSize="large" />}
                color={
                  dashboardMetrics.team_utilization_rate >= 80 ? 'success.main' :
                  dashboardMetrics.team_utilization_rate >= 60 ? 'primary.main' :
                  'warning.main'
                }
                progress={dashboardMetrics.team_utilization_rate}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <StatCard
                title="Active Systems"
                value={dashboardMetrics.active_systems}
                subtitle={`${dashboardMetrics.total_systems} total`}
                icon={<Assessment fontSize="large" />}
                color="info.main"
              />
            </Grid>
          </Grid>
        )}
      </TabPanel>

      {/* Delivery Tab */}
      <TabPanel value={tabValue} index={1}>
        {dashboardMetrics && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Initiative Status
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2">Initiative Completion</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {dashboardMetrics.initiative_completion_rate.toFixed(1)}%
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={dashboardMetrics.initiative_completion_rate}
                    color="primary"
                    sx={{ height: 8, borderRadius: 4, mb: 2 }}
                  />

                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2">Average Progress</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {dashboardMetrics.average_initiative_progress.toFixed(1)}%
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={dashboardMetrics.average_initiative_progress}
                    color="info"
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                </Box>
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Workstream Performance
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Box display="flex" justifyContent="space-between" mb={1}>
                    <Typography variant="body2">Story Completion</Typography>
                    <Typography variant="body2" fontWeight="bold">
                      {dashboardMetrics.story_completion_rate.toFixed(1)}%
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={dashboardMetrics.story_completion_rate}
                    color="success"
                    sx={{ height: 8, borderRadius: 4, mb: 2 }}
                  />

                  <Typography variant="body2" color="text.secondary">
                    {dashboardMetrics.completed_user_stories} of {dashboardMetrics.total_user_stories} stories completed
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Velocity: {dashboardMetrics.delivery_velocity.toFixed(1)} stories/sprint
                  </Typography>
                </Box>
              </Paper>
            </Grid>

            <Grid item xs={12}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Delivery Summary
                </Typography>
                <Grid container spacing={2} sx={{ mt: 1 }}>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="body2" color="text.secondary">
                      Active Initiatives
                    </Typography>
                    <Typography variant="h5" fontWeight="bold">
                      {dashboardMetrics.active_initiatives}
                    </Typography>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="body2" color="text.secondary">
                      Active Workstreams
                    </Typography>
                    <Typography variant="h5" fontWeight="bold">
                      {dashboardMetrics.active_workstreams}
                    </Typography>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="body2" color="text.secondary">
                      Delivery Velocity
                    </Typography>
                    <Typography variant="h5" fontWeight="bold">
                      {dashboardMetrics.delivery_velocity.toFixed(1)}
                    </Typography>
                  </Grid>
                  <Grid item xs={6} sm={3}>
                    <Typography variant="body2" color="text.secondary">
                      Quality Score
                    </Typography>
                    <Typography variant="h5" fontWeight="bold">
                      {dashboardMetrics.quality_score.toFixed(1)}
                    </Typography>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>
          </Grid>
        )}
      </TabPanel>

      {/* Quality & Health Tab */}
      <TabPanel value={tabValue} index={2}>
        {dashboardMetrics && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Overall Health
                </Typography>
                <Box sx={{ textAlign: 'center', py: 3 }}>
                  <Typography variant="h1" fontWeight="bold" color={
                    dashboardMetrics.overall_health_score >= 80 ? 'success.main' :
                    dashboardMetrics.overall_health_score >= 60 ? 'warning.main' :
                    'error.main'
                  }>
                    {dashboardMetrics.overall_health_score.toFixed(1)}
                  </Typography>
                  <Typography variant="h6" color="text.secondary">
                    Health Score
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={dashboardMetrics.overall_health_score}
                    color={
                      dashboardMetrics.overall_health_score >= 80 ? 'success' :
                      dashboardMetrics.overall_health_score >= 60 ? 'warning' :
                      'error'
                    }
                    sx={{ height: 12, borderRadius: 6, mt: 2 }}
                  />
                </Box>
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Quality Metrics
                </Typography>
                <Box sx={{ textAlign: 'center', py: 3 }}>
                  <Typography variant="h1" fontWeight="bold" color="primary.main">
                    {dashboardMetrics.quality_score.toFixed(1)}
                  </Typography>
                  <Typography variant="h6" color="text.secondary">
                    Quality Score
                  </Typography>
                  <LinearProgress
                    variant="determinate"
                    value={dashboardMetrics.quality_score}
                    color="primary"
                    sx={{ height: 12, borderRadius: 6, mt: 2 }}
                  />
                </Box>
              </Paper>
            </Grid>

            <Grid item xs={12}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Risk & Blocker Summary
                </Typography>
                <Grid container spacing={3} sx={{ mt: 1 }}>
                  <Grid item xs={12} sm={6} md={3}>
                    <Box textAlign="center">
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Critical Blockers
                      </Typography>
                      <Typography variant="h3" fontWeight="bold" color="error.main">
                        {dashboardMetrics.critical_blockers}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        of {dashboardMetrics.total_blockers} total
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Box textAlign="center">
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Critical Issues
                      </Typography>
                      <Typography variant="h3" fontWeight="bold" color="error.main">
                        {dashboardMetrics.critical_issues}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        of {dashboardMetrics.total_issues} total
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Box textAlign="center">
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        High Risks
                      </Typography>
                      <Typography variant="h3" fontWeight="bold" color="warning.main">
                        {dashboardMetrics.high_risks}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        of {dashboardMetrics.total_risks} total
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <Box textAlign="center">
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Broken Dependencies
                      </Typography>
                      <Typography variant="h3" fontWeight="bold" color={
                        dashboardMetrics.broken_dependencies > 0 ? 'error.main' : 'success.main'
                      }>
                        {dashboardMetrics.broken_dependencies}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        of {dashboardMetrics.total_dependencies} total
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Paper>
            </Grid>
          </Grid>
        )}
      </TabPanel>

      {/* Custom Metrics Tab */}
      <TabPanel value={tabValue} index={3}>
        <Box sx={{ mb: 3 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Category</InputLabel>
                <Select
                  value={filterCategory}
                  label="Category"
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  <MenuItem value="all">All Categories</MenuItem>
                  <MenuItem value="strategy">Strategy</MenuItem>
                  <MenuItem value="delivery">Delivery</MenuItem>
                  <MenuItem value="quality">Quality</MenuItem>
                  <MenuItem value="velocity">Velocity</MenuItem>
                  <MenuItem value="health">Health</MenuItem>
                  <MenuItem value="business">Business</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>

        {customMetrics.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <Assessment sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No custom metrics yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Custom metrics will be displayed here
            </Typography>
          </Paper>
        ) : (
          <Grid container spacing={3}>
            {customMetrics.map((metric) => (
              <Grid item xs={12} sm={6} md={4} key={metric.id}>
                <MetricCard metric={metric} showTarget />
              </Grid>
            ))}
          </Grid>
        )}
      </TabPanel>
    </Container>
  )
}
