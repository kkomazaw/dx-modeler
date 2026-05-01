import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Container,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  Divider,
  Alert,
  CircularProgress,
  Paper,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
} from '@mui/material'
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
} from '@mui/icons-material'
import { strategyApi } from '@/services/strategyApi'
import { okrApi } from '@/services/okrApi'
import type { Strategy, StrategyStatus } from '@/types/strategy'
import type { OKR } from '@/types/okr'
import StrategyFormDialog from '@/components/strategy/StrategyFormDialog'

const statusColors: Record<StrategyStatus, 'default' | 'primary' | 'secondary'> = {
  draft: 'default',
  active: 'primary',
  archived: 'secondary',
}

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  )
}

export default function StrategyDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [strategy, setStrategy] = useState<Strategy | null>(null)
  const [okrs, setOKRs] = useState<OKR[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tabValue, setTabValue] = useState(0)
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    if (id) {
      loadStrategy()
      loadOKRs()
    }
  }, [id])

  const loadStrategy = async () => {
    if (!id) return

    try {
      setLoading(true)
      setError(null)
      const data = await strategyApi.getStrategy(id)
      setStrategy(data)
    } catch (err: any) {
      setError(err.message || 'Failed to load strategy')
    } finally {
      setLoading(false)
    }
  }

  const loadOKRs = async () => {
    if (!id) return

    try {
      const response = await okrApi.listOKRs({ strategy_id: id })
      setOKRs(response.okrs)
    } catch (err: any) {
      console.error('Failed to load OKRs:', err)
    }
  }

  const handleDelete = async () => {
    if (!strategy) return

    if (window.confirm(`Delete strategy "${strategy.name}"?`)) {
      try {
        await strategyApi.deleteStrategy(strategy.id)
        navigate('/strategies')
      } catch (err: any) {
        setError(err.message || 'Failed to delete strategy')
      }
    }
  }

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue)
  }

  if (loading) {
    return (
      <Container maxWidth="xl">
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    )
  }

  if (error || !strategy) {
    return (
      <Container maxWidth="xl">
        <Alert severity="error" sx={{ mt: 2 }}>
          {error || 'Strategy not found'}
        </Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/strategies')}
          sx={{ mt: 2 }}
        >
          Back to Strategies
        </Button>
      </Container>
    )
  }

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/strategies')}
          sx={{ mb: 2 }}
        >
          Back to Strategies
        </Button>

        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              {strategy.name}
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Chip
                label={strategy.status}
                color={statusColors[strategy.status]}
                size="small"
                sx={{ mr: 1 }}
              />
              {strategy.maturity_level && (
                <Chip
                  label={strategy.maturity_level}
                  size="small"
                  variant="outlined"
                />
              )}
            </Box>
          </Box>
          <Box>
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => setDialogOpen(true)}
              sx={{ mr: 1 }}
            >
              Edit
            </Button>
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={handleDelete}
            >
              Delete
            </Button>
          </Box>
        </Box>
      </Box>

      <Tabs value={tabValue} onChange={handleTabChange} sx={{ mb: 2 }}>
        <Tab label="Overview" />
        <Tab label={`OKRs (${okrs.length})`} />
        <Tab label="Roadmap" />
      </Tabs>

      <TabPanel value={tabValue} index={0}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Vision
                </Typography>
                <Typography variant="body1" paragraph>
                  {strategy.vision}
                </Typography>

                {strategy.mission && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="h6" gutterBottom>
                      Mission
                    </Typography>
                    <Typography variant="body1" paragraph>
                      {strategy.mission}
                    </Typography>
                  </>
                )}

                {strategy.maturity_level && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="h6" gutterBottom>
                      Digital Maturity Level
                    </Typography>
                    <Typography variant="body1" paragraph>
                      {strategy.maturity_level}
                    </Typography>
                  </>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2, mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Status
              </Typography>
              <Chip
                label={strategy.status}
                color={statusColors[strategy.status]}
                size="medium"
              />
            </Paper>

            {(strategy.start_date || strategy.end_date) && (
              <Paper sx={{ p: 2, mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Timeline
                </Typography>
                {strategy.start_date && (
                  <Typography variant="body2">
                    Start: {new Date(strategy.start_date).toLocaleDateString()}
                  </Typography>
                )}
                {strategy.end_date && (
                  <Typography variant="body2">
                    End: {new Date(strategy.end_date).toLocaleDateString()}
                  </Typography>
                )}
              </Paper>
            )}

            <Paper sx={{ p: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Quick Stats
              </Typography>
              <Typography variant="body2">
                OKRs: {okrs.length}
              </Typography>
              <Typography variant="body2">
                Active OKRs: {okrs.filter(o => o.status === 'active').length}
              </Typography>
            </Paper>
          </Grid>
        </Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <Box sx={{ mb: 2 }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate(`/okrs/new?strategy_id=${strategy.id}`)}
          >
            New OKR
          </Button>
        </Box>

        {okrs.length === 0 ? (
          <Card>
            <CardContent>
              <Box textAlign="center" py={4}>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No OKRs yet
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Create your first OKR to start tracking objectives
                </Typography>
              </Box>
            </CardContent>
          </Card>
        ) : (
          <Grid container spacing={2}>
            {okrs.map((okr) => (
              <Grid item xs={12} key={okr.id}>
                <Card
                  sx={{
                    '&:hover': { boxShadow: 3, cursor: 'pointer' },
                    transition: 'box-shadow 0.2s'
                  }}
                  onClick={() => navigate(`/okrs/${okr.id}`)}
                >
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                      <Box flexGrow={1}>
                        <Typography variant="h6" gutterBottom>
                          {okr.objective}
                        </Typography>
                        {okr.description && (
                          <Typography variant="body2" color="text.secondary" paragraph>
                            {okr.description}
                          </Typography>
                        )}
                        <Box>
                          <Chip
                            label={okr.status}
                            size="small"
                            color={okr.status === 'active' ? 'primary' : 'default'}
                            sx={{ mr: 1 }}
                          />
                          {okr.quarter && (
                            <Chip
                              label={okr.quarter}
                              size="small"
                              variant="outlined"
                              sx={{ mr: 1 }}
                            />
                          )}
                          <Chip
                            label={`${okr.year}`}
                            size="small"
                            variant="outlined"
                          />
                        </Box>
                      </Box>
                      <Box sx={{ textAlign: 'center', minWidth: 80 }}>
                        <Typography variant="h5" color="primary">
                          {okr.progress}%
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Progress
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        {strategy.roadmap && strategy.roadmap.phases && strategy.roadmap.phases.length > 0 ? (
          <Grid container spacing={3}>
            {strategy.roadmap.phases.map((phase, index) => (
              <Grid item xs={12} md={6} lg={4} key={index}>
                <Card>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {phase.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                      {new Date(phase.start).toLocaleDateString()} - {new Date(phase.end).toLocaleDateString()}
                    </Typography>
                    <Divider sx={{ my: 1 }} />
                    <Typography variant="subtitle2" gutterBottom>
                      Objectives:
                    </Typography>
                    <List dense>
                      {phase.objectives.map((objective, objIndex) => (
                        <ListItem key={objIndex}>
                          <ListItemText primary={`• ${objective}`} />
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        ) : (
          <Card>
            <CardContent>
              <Box textAlign="center" py={4}>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No roadmap defined
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Edit this strategy to add a roadmap with phases and objectives
                </Typography>
              </Box>
            </CardContent>
          </Card>
        )}
      </TabPanel>

      <StrategyFormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSuccess={() => {
          loadStrategy()
          setDialogOpen(false)
        }}
        strategy={strategy}
      />
    </Container>
  )
}
