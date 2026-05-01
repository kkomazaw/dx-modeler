import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Container,
  Typography,
  Grid,
  Paper,
  Box,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  LinearProgress,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
} from '@mui/material'
import {
  Assessment,
  AccountTree,
  WorkOutline,
  TrendingUp,
  EmojiEvents,
  FlagOutlined,
  Computer,
  People,
  Search,
  Warning,
  Stream,
  Gavel,
  Block,
  Analytics,
  Timeline,
  Description,
  Notifications,
} from '@mui/icons-material'
import { strategyApi } from '@/services/strategyApi'
import { okrApi } from '@/services/okrApi'
import { initiativeApi } from '@/services/initiativeApi'
import { systemApi } from '@/services/systemApi'
import { useAuthStore } from '@/store/auth/authStore'
import type { Strategy } from '@/types/strategy'
import type { OKR } from '@/types/okr'
import type { Initiative } from '@/types/initiative'
import type { System } from '@/types/system'

const StatCard = ({
  title,
  value,
  icon,
  color = 'primary.main',
  loading = false,
}: {
  title: string
  value: string | number
  icon: React.ReactNode
  color?: string
  loading?: boolean
}) => (
  <Paper sx={{ p: 3, height: '100%' }}>
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
      <Box sx={{ mr: 2, color }}>{icon}</Box>
      <Typography variant="h6">{title}</Typography>
    </Box>
    {loading ? (
      <CircularProgress size={40} />
    ) : (
      <Typography variant="h3" color={color}>
        {value}
      </Typography>
    )}
  </Paper>
)

export default function DashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [strategies, setStrategies] = useState<Strategy[]>([])
  const [okrs, setOKRs] = useState<OKR[]>([])
  const [initiatives, setInitiatives] = useState<Initiative[]>([])
  const [systems, setSystems] = useState<System[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (organizationId) {
      loadDashboardData()
    }
  }, [organizationId])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      const [strategiesRes, okrsRes, initiativesRes, systemsRes] = await Promise.all([
        strategyApi.listStrategies({ organization_id: organizationId }),
        okrApi.listOKRs({ year: new Date().getFullYear() }),
        initiativeApi.listInitiatives({ organization_id: organizationId }),
        systemApi.listSystems({ organization_id: organizationId }),
      ])
      setStrategies(strategiesRes.strategies)
      setOKRs(okrsRes.okrs)
      setInitiatives(initiativesRes.initiatives)
      setSystems(systemsRes.systems)
    } catch (err: any) {
      console.error('Failed to load dashboard data:', err)
    } finally {
      setLoading(false)
    }
  }

  const activeStrategies = strategies.filter((s) => s.status === 'active')
  const activeOKRs = okrs.filter((o) => o.status === 'active')
  const inProgressInitiatives = initiatives.filter((i) => i.status === 'in_progress')
  const activeSystems = systems.filter((s) => s.status === 'active')

  const averageProgress = initiatives.length > 0
    ? Math.round(initiatives.reduce((sum, i) => sum + i.progress, 0) / initiatives.length)
    : 0

  const recentInitiatives = initiatives
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 5)

  const topOKRs = okrs
    .filter((o) => o.status === 'active')
    .sort((a, b) => b.progress - a.progress)
    .slice(0, 5)

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Overview of your digital transformation initiatives and progress
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Stats Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Strategies"
            value={activeStrategies.length}
            icon={<AccountTree fontSize="large" />}
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active OKRs"
            value={activeOKRs.length}
            icon={<EmojiEvents fontSize="large" />}
            color="success.main"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="In Progress"
            value={inProgressInitiatives.length}
            icon={<WorkOutline fontSize="large" />}
            color="warning.main"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Systems"
            value={activeSystems.length}
            icon={<Computer fontSize="large" />}
            color="info.main"
            loading={loading}
          />
        </Grid>

        {/* Active OKRs */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  Top Performing OKRs
                </Typography>
                <Chip label={topOKRs.length} size="small" color="primary" />
              </Box>

              {loading ? (
                <Box display="flex" justifyContent="center" py={4}>
                  <CircularProgress />
                </Box>
              ) : topOKRs.length === 0 ? (
                <Box textAlign="center" py={4}>
                  <Typography variant="body2" color="text.secondary">
                    No active OKRs
                  </Typography>
                </Box>
              ) : (
                <List>
                  {topOKRs.map((okr) => (
                    <ListItem
                      key={okr.id}
                      button
                      onClick={() => navigate(`/okrs/${okr.id}`)}
                      sx={{ px: 0 }}
                    >
                      <ListItemText
                        primary={okr.objective}
                        secondary={
                          <Box sx={{ mt: 1 }}>
                            <Box display="flex" justifyContent="space-between" mb={0.5}>
                              <Typography variant="caption" color="text.secondary">
                                {okr.quarter} {okr.year}
                              </Typography>
                              <Typography variant="caption" fontWeight="bold">
                                {okr.progress}%
                              </Typography>
                            </Box>
                            <LinearProgress
                              variant="determinate"
                              value={okr.progress}
                              sx={{ height: 4, borderRadius: 2 }}
                            />
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
            <CardActions>
              <Button size="small" onClick={() => navigate('/okrs')}>
                View All OKRs
              </Button>
            </CardActions>
          </Card>
        </Grid>

        {/* Recent Initiatives */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  Recent Initiatives
                </Typography>
                <Chip label={recentInitiatives.length} size="small" color="primary" />
              </Box>

              {loading ? (
                <Box display="flex" justifyContent="center" py={4}>
                  <CircularProgress />
                </Box>
              ) : recentInitiatives.length === 0 ? (
                <Box textAlign="center" py={4}>
                  <Typography variant="body2" color="text.secondary">
                    No initiatives yet
                  </Typography>
                </Box>
              ) : (
                <List>
                  {recentInitiatives.map((initiative) => (
                    <ListItem
                      key={initiative.id}
                      button
                      onClick={() => navigate(`/initiatives/${initiative.id}`)}
                      sx={{ px: 0 }}
                    >
                      <ListItemText
                        primary={initiative.name}
                        secondary={
                          <Box sx={{ mt: 1 }}>
                            <Box display="flex" gap={0.5} mb={0.5}>
                              <Chip
                                label={initiative.status}
                                size="small"
                                color={initiative.status === 'in_progress' ? 'primary' : 'default'}
                                sx={{ height: 20, fontSize: '0.7rem' }}
                              />
                              <Chip
                                label={initiative.priority}
                                size="small"
                                variant="outlined"
                                sx={{ height: 20, fontSize: '0.7rem' }}
                              />
                            </Box>
                            <LinearProgress
                              variant="determinate"
                              value={initiative.progress}
                              sx={{ height: 4, borderRadius: 2 }}
                            />
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
            <CardActions>
              <Button size="small" onClick={() => navigate('/initiatives')}>
                View All Initiatives
              </Button>
            </CardActions>
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Box display="flex" gap={2} flexWrap="wrap" mt={2}>
              <Button
                variant="contained"
                startIcon={<Analytics />}
                onClick={() => navigate('/metrics')}
              >
                Metrics & Analytics
              </Button>
              <Button
                variant="outlined"
                startIcon={<Notifications />}
                onClick={() => navigate('/notifications')}
              >
                Notifications
              </Button>
              <Button
                variant="outlined"
                startIcon={<Timeline />}
                onClick={() => navigate('/roadmap')}
              >
                Roadmap & Timeline
              </Button>
              <Button
                variant="outlined"
                startIcon={<Description />}
                onClick={() => navigate('/reports')}
              >
                Reports & Export
              </Button>
              <Button
                variant="outlined"
                startIcon={<AccountTree />}
                onClick={() => navigate('/strategies')}
              >
                Manage Strategies
              </Button>
              <Button
                variant="outlined"
                startIcon={<EmojiEvents />}
                onClick={() => navigate('/okrs')}
              >
                View OKRs
              </Button>
              <Button
                variant="outlined"
                startIcon={<WorkOutline />}
                onClick={() => navigate('/initiatives')}
              >
                View Initiatives
              </Button>
              <Button
                variant="outlined"
                startIcon={<Stream />}
                onClick={() => navigate('/workstreams')}
              >
                Workstreams
              </Button>
              <Button
                variant="outlined"
                startIcon={<Computer />}
                onClick={() => navigate('/systems')}
              >
                System Portfolio
              </Button>
              <Button
                variant="outlined"
                startIcon={<TrendingUp />}
                onClick={() => navigate('/kpis')}
              >
                KPIs
              </Button>
              <Button
                variant="outlined"
                startIcon={<People />}
                onClick={() => navigate('/teams')}
              >
                Teams
              </Button>
              <Button
                variant="outlined"
                startIcon={<EmojiEvents />}
                onClick={() => navigate('/retrospectives')}
              >
                Retrospectives
              </Button>
              <Button
                variant="outlined"
                startIcon={<Search />}
                onClick={() => navigate('/user-researches')}
              >
                User Research
              </Button>
              <Button
                variant="outlined"
                startIcon={<Warning />}
                onClick={() => navigate('/issues')}
              >
                Issues & Risks
              </Button>
              <Button
                variant="outlined"
                startIcon={<Block />}
                onClick={() => navigate('/dependencies')}
              >
                Dependencies & Blockers
              </Button>
              <Button
                variant="outlined"
                startIcon={<Gavel />}
                onClick={() => navigate('/decisions')}
              >
                Decision Log
              </Button>
              <Button
                variant="outlined"
                startIcon={<Assessment />}
                onClick={() => navigate('/ai-assistant')}
              >
                AI Assistant
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Strategy Status Distribution */}
        {strategies.length > 0 && (
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Strategy Status
              </Typography>
              <Box sx={{ mt: 2 }}>
                {['draft', 'active', 'archived'].map((status) => {
                  const count = strategies.filter((s) => s.status === status).length
                  const percentage = (count / strategies.length) * 100
                  return (
                    <Box key={status} sx={{ mb: 2 }}>
                      <Box display="flex" justifyContent="space-between" mb={0.5}>
                        <Typography variant="body2" textTransform="capitalize">
                          {status}
                        </Typography>
                        <Typography variant="body2" fontWeight="bold">
                          {count}
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={percentage}
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                    </Box>
                  )
                })}
              </Box>
            </Paper>
          </Grid>
        )}

        {/* Initiative Status Distribution */}
        {initiatives.length > 0 && (
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Initiative Status
              </Typography>
              <Box sx={{ mt: 2 }}>
                {['planned', 'in_progress', 'on_hold', 'completed', 'cancelled'].map((status) => {
                  const count = initiatives.filter((i) => i.status === status).length
                  const percentage = (count / initiatives.length) * 100
                  return (
                    <Box key={status} sx={{ mb: 2 }}>
                      <Box display="flex" justifyContent="space-between" mb={0.5}>
                        <Typography variant="body2" textTransform="capitalize">
                          {status.replace('_', ' ')}
                        </Typography>
                        <Typography variant="body2" fontWeight="bold">
                          {count}
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={percentage}
                        color={
                          status === 'completed' ? 'success' :
                          status === 'in_progress' ? 'primary' :
                          status === 'on_hold' ? 'warning' :
                          'default'
                        }
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                    </Box>
                  )
                })}
              </Box>
            </Paper>
          </Grid>
        )}
      </Grid>
    </Container>
  )
}
