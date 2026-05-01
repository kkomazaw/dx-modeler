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
  LinearProgress,
  Divider,
  Alert,
  CircularProgress,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material'
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
  TrendingUp as TrendingUpIcon,
} from '@mui/icons-material'
import { kpiApi } from '@/services/kpiApi'
import type { KPI, KPIStatus, KPICategory } from '@/types/kpi'
import KPIFormDialog from '@/components/kpi/KPIFormDialog'

const statusColors: Record<KPIStatus, 'success' | 'warning' | 'error' | 'default'> = {
  on_track: 'success',
  at_risk: 'warning',
  off_track: 'error',
  achieved: 'default',
}

const categoryColors: Record<KPICategory, string> = {
  business: '#1976d2',
  technical: '#9c27b0',
  customer: '#f57c00',
  process: '#388e3c',
  financial: '#d32f2f',
  quality: '#0288d1',
}

export default function KPIDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [kpi, setKPI] = useState<KPI | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    if (id) {
      loadKPI()
    }
  }, [id])

  const loadKPI = async () => {
    if (!id) return

    try {
      setLoading(true)
      setError(null)
      const data = await kpiApi.getKPI(id)
      setKPI(data)
    } catch (err: any) {
      setError(err.message || 'Failed to load KPI')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!kpi) return

    if (window.confirm(`Delete KPI "${kpi.name}"?`)) {
      try {
        await kpiApi.deleteKPI(kpi.id)
        navigate('/kpis')
      } catch (err: any) {
        setError(err.message || 'Failed to delete KPI')
      }
    }
  }

  const calculateProgress = (kpi: KPI): number => {
    if (kpi.baseline_value === undefined || kpi.baseline_value === null) {
      return kpi.target_value > 0 ? (kpi.current_value / kpi.target_value) * 100 : 0
    }
    const range = kpi.target_value - kpi.baseline_value
    if (range === 0) return 100
    const progress = ((kpi.current_value - kpi.baseline_value) / range) * 100
    return Math.max(0, Math.min(100, progress))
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

  if (error || !kpi) {
    return (
      <Container maxWidth="xl">
        <Alert severity="error" sx={{ mt: 2 }}>
          {error || 'KPI not found'}
        </Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/kpis')}
          sx={{ mt: 2 }}
        >
          Back to KPIs
        </Button>
      </Container>
    )
  }

  const progress = calculateProgress(kpi)

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/kpis')}
          sx={{ mb: 2 }}
        >
          Back to KPIs
        </Button>

        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Box display="flex" alignItems="center" gap={2} mb={1}>
              <TrendingUpIcon fontSize="large" sx={{ color: categoryColors[kpi.category] }} />
              <Typography variant="h4" component="h1">
                {kpi.name}
              </Typography>
            </Box>
            <Box sx={{ mb: 2 }}>
              <Chip
                label={kpi.status.replace('_', ' ')}
                color={statusColors[kpi.status]}
                size="small"
                sx={{ mr: 1 }}
              />
              <Chip
                label={kpi.category}
                size="small"
                variant="outlined"
                sx={{
                  mr: 1,
                  borderColor: categoryColors[kpi.category],
                  color: categoryColors[kpi.category]
                }}
              />
              <Chip
                label={kpi.frequency}
                size="small"
                variant="outlined"
              />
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

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          {kpi.description && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Description
                </Typography>
                <Typography variant="body1" paragraph>
                  {kpi.description}
                </Typography>
              </CardContent>
            </Card>
          )}

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Current Performance
              </Typography>
              <Box sx={{ mb: 3 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="body1">
                    {kpi.metric_name}: {kpi.current_value} / {kpi.target_value} {kpi.unit}
                    {kpi.baseline_value !== undefined && kpi.baseline_value !== null && (
                      <Typography component="span" variant="body2" color="text.secondary">
                        {' '}(from {kpi.baseline_value})
                      </Typography>
                    )}
                  </Typography>
                  <Typography variant="h4" color="primary">
                    {progress.toFixed(0)}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={progress}
                  color={
                    kpi.status === 'on_track' ? 'success' :
                    kpi.status === 'at_risk' ? 'warning' :
                    kpi.status === 'achieved' ? 'primary' : 'error'
                  }
                  sx={{ height: 12, borderRadius: 6 }}
                />
              </Box>

              <Grid container spacing={2}>
                {kpi.baseline_value !== undefined && kpi.baseline_value !== null && (
                  <Grid item xs={12} sm={4}>
                    <Paper sx={{ p: 2 }}>
                      <Typography variant="caption" color="text.secondary">
                        Baseline
                      </Typography>
                      <Typography variant="h5">
                        {kpi.baseline_value} {kpi.unit}
                      </Typography>
                    </Paper>
                  </Grid>
                )}
                <Grid item xs={12} sm={4}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="caption" color="text.secondary">
                      Current
                    </Typography>
                    <Typography variant="h5" color="primary">
                      {kpi.current_value} {kpi.unit}
                    </Typography>
                  </Paper>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="caption" color="text.secondary">
                      Target
                    </Typography>
                    <Typography variant="h5" color="success.main">
                      {kpi.target_value} {kpi.unit}
                    </Typography>
                  </Paper>
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {kpi.trend_data && kpi.trend_data.length > 0 && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Historical Data
                </Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Date</TableCell>
                        <TableCell align="right">Value</TableCell>
                        <TableCell align="right">Change</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {kpi.trend_data.map((point, index) => {
                        const prevValue = index > 0 ? kpi.trend_data![index - 1].value : null
                        const change = prevValue !== null ? point.value - prevValue : null
                        return (
                          <TableRow key={point.date}>
                            <TableCell>
                              {new Date(point.date).toLocaleDateString()}
                            </TableCell>
                            <TableCell align="right">
                              {point.value} {kpi.unit}
                            </TableCell>
                            <TableCell align="right">
                              {change !== null && (
                                <Typography
                                  variant="body2"
                                  color={change > 0 ? 'success.main' : change < 0 ? 'error.main' : 'text.secondary'}
                                >
                                  {change > 0 ? '+' : ''}{change.toFixed(2)}
                                </Typography>
                              )}
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          )}
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              KPI Information
            </Typography>
            <Divider sx={{ my: 1 }} />

            <Box mb={2}>
              <Typography variant="caption" color="text.secondary">
                Metric Name
              </Typography>
              <Typography variant="body2">
                {kpi.metric_name}
              </Typography>
            </Box>

            <Box mb={2}>
              <Typography variant="caption" color="text.secondary">
                Category
              </Typography>
              <Typography variant="body2" sx={{ color: categoryColors[kpi.category] }}>
                {kpi.category}
              </Typography>
            </Box>

            <Box mb={2}>
              <Typography variant="caption" color="text.secondary">
                Measurement Frequency
              </Typography>
              <Typography variant="body2">
                {kpi.frequency}
              </Typography>
            </Box>

            {kpi.owner && (
              <Box mb={2}>
                <Typography variant="caption" color="text.secondary">
                  Owner
                </Typography>
                <Typography variant="body2">
                  {kpi.owner}
                </Typography>
              </Box>
            )}

            {kpi.data_source && (
              <Box mb={2}>
                <Typography variant="caption" color="text.secondary">
                  Data Source
                </Typography>
                <Typography variant="body2">
                  {kpi.data_source}
                </Typography>
              </Box>
            )}

            <Box mb={2}>
              <Typography variant="caption" color="text.secondary">
                Status
              </Typography>
              <Typography variant="body2">
                {kpi.status.replace('_', ' ')}
              </Typography>
            </Box>

            <Box mb={2}>
              <Typography variant="caption" color="text.secondary">
                Created
              </Typography>
              <Typography variant="body2">
                {new Date(kpi.created_at).toLocaleDateString()}
              </Typography>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary">
                Last Updated
              </Typography>
              <Typography variant="body2">
                {new Date(kpi.updated_at).toLocaleDateString()}
              </Typography>
            </Box>
          </Paper>

          {(kpi.strategy_id || kpi.okr_id || kpi.initiative_id) && (
            <Paper sx={{ p: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Related Items
              </Typography>
              <Divider sx={{ my: 1 }} />

              {kpi.strategy_id && (
                <Box mb={1}>
                  <Button
                    size="small"
                    onClick={() => navigate(`/strategies/${kpi.strategy_id}`)}
                  >
                    View Strategy
                  </Button>
                </Box>
              )}

              {kpi.okr_id && (
                <Box mb={1}>
                  <Button
                    size="small"
                    onClick={() => navigate(`/okrs/${kpi.okr_id}`)}
                  >
                    View OKR
                  </Button>
                </Box>
              )}

              {kpi.initiative_id && (
                <Box>
                  <Button
                    size="small"
                    onClick={() => navigate(`/initiatives/${kpi.initiative_id}`)}
                  >
                    View Initiative
                  </Button>
                </Box>
              )}
            </Paper>
          )}
        </Grid>
      </Grid>

      <KPIFormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSuccess={() => {
          loadKPI()
          setDialogOpen(false)
        }}
        kpi={kpi}
      />
    </Container>
  )
}
