import { useState, useEffect } from 'react'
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
  IconButton,
  Menu,
  MenuItem,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  SelectChangeEvent,
} from '@mui/material'
import {
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  TrendingFlat as TrendingFlatIcon,
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { kpiApi } from '@/services/kpiApi'
import type { KPI, KPIStatus, KPICategory } from '@/types/kpi'
import { useAuthStore } from '@/store/auth/authStore'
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

export default function KPIsPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [kpis, setKPIs] = useState<KPI[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedKPI, setSelectedKPI] = useState<KPI | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingKPI, setEditingKPI] = useState<KPI | null>(null)

  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')

  useEffect(() => {
    if (organizationId) {
      loadKPIs()
    }
  }, [organizationId, filterCategory, filterStatus])

  const loadKPIs = async () => {
    try {
      setLoading(true)
      setError(null)

      const params: any = {
        organization_id: organizationId,
      }

      if (filterCategory !== 'all') {
        params.category = filterCategory
      }

      if (filterStatus !== 'all') {
        params.status = filterStatus
      }

      const response = await kpiApi.listKPIs(params)
      setKPIs(response.kpis)
    } catch (err: any) {
      setError(err.message || 'Failed to load KPIs')
    } finally {
      setLoading(false)
    }
  }

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, kpi: KPI) => {
    event.stopPropagation()
    setAnchorEl(event.currentTarget)
    setSelectedKPI(kpi)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedKPI(null)
  }

  const handleView = () => {
    if (selectedKPI) {
      navigate(`/kpis/${selectedKPI.id}`)
    }
    handleMenuClose()
  }

  const handleEdit = () => {
    if (selectedKPI) {
      setEditingKPI(selectedKPI)
      setDialogOpen(true)
    }
    handleMenuClose()
  }

  const handleDelete = async () => {
    if (selectedKPI && window.confirm(`Delete KPI "${selectedKPI.name}"?`)) {
      try {
        await kpiApi.deleteKPI(selectedKPI.id)
        await loadKPIs()
      } catch (err: any) {
        setError(err.message || 'Failed to delete KPI')
      }
    }
    handleMenuClose()
  }

  const handleCreate = () => {
    setEditingKPI(null)
    setDialogOpen(true)
  }

  const handleCategoryChange = (event: SelectChangeEvent) => {
    setFilterCategory(event.target.value)
  }

  const handleStatusChange = (event: SelectChangeEvent) => {
    setFilterStatus(event.target.value)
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

  const getTrendIcon = (kpi: KPI) => {
    if (!kpi.trend_data || kpi.trend_data.length < 2) {
      return <TrendingFlatIcon />
    }
    const lastTwo = kpi.trend_data.slice(-2)
    const trend = lastTwo[1].value - lastTwo[0].value
    if (trend > 0) return <TrendingUpIcon color="success" />
    if (trend < 0) return <TrendingDownIcon color="error" />
    return <TrendingFlatIcon />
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

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h4" component="h1">
            Key Performance Indicators (KPIs)
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreate}
          >
            New KPI
          </Button>
        </Box>
        <Typography variant="body1" color="text.secondary">
          Track and measure key metrics to monitor organizational performance and progress.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Category</InputLabel>
              <Select
                value={filterCategory}
                label="Category"
                onChange={handleCategoryChange}
              >
                <MenuItem value="all">All Categories</MenuItem>
                <MenuItem value="business">Business</MenuItem>
                <MenuItem value="technical">Technical</MenuItem>
                <MenuItem value="customer">Customer</MenuItem>
                <MenuItem value="process">Process</MenuItem>
                <MenuItem value="financial">Financial</MenuItem>
                <MenuItem value="quality">Quality</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                value={filterStatus}
                label="Status"
                onChange={handleStatusChange}
              >
                <MenuItem value="all">All Status</MenuItem>
                <MenuItem value="on_track">On Track</MenuItem>
                <MenuItem value="at_risk">At Risk</MenuItem>
                <MenuItem value="off_track">Off Track</MenuItem>
                <MenuItem value="achieved">Achieved</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Box>

      {kpis.length === 0 ? (
        <Card>
          <CardContent>
            <Box textAlign="center" py={4}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No KPIs yet
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Get started by creating your first KPI to track performance
              </Typography>
              <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
                Create KPI
              </Button>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {kpis.map((kpi) => {
            const progress = calculateProgress(kpi)
            return (
              <Grid item xs={12} md={6} lg={4} key={kpi.id}>
                <Card
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    '&:hover': { boxShadow: 3, cursor: 'pointer' },
                    transition: 'box-shadow 0.2s',
                    borderLeft: 4,
                    borderColor: categoryColors[kpi.category],
                  }}
                  onClick={() => navigate(`/kpis/${kpi.id}`)}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Box flexGrow={1}>
                        <Typography variant="h6" component="h2" gutterBottom>
                          {kpi.name}
                        </Typography>
                      </Box>
                      <Box display="flex" alignItems="center" gap={1}>
                        {getTrendIcon(kpi)}
                        <IconButton
                          size="small"
                          onClick={(e) => handleMenuOpen(e, kpi)}
                        >
                          <MoreVertIcon />
                        </IconButton>
                      </Box>
                    </Box>

                    {kpi.description && (
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {kpi.description}
                      </Typography>
                    )}

                    <Box mb={2} display="flex" gap={0.5} flexWrap="wrap">
                      <Chip
                        label={kpi.status.replace('_', ' ')}
                        color={statusColors[kpi.status]}
                        size="small"
                      />
                      <Chip
                        label={kpi.category}
                        size="small"
                        variant="outlined"
                        sx={{ borderColor: categoryColors[kpi.category], color: categoryColors[kpi.category] }}
                      />
                      <Chip
                        label={kpi.frequency}
                        size="small"
                        variant="outlined"
                      />
                    </Box>

                    <Box>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                        <Typography variant="body2" color="text.secondary">
                          {kpi.metric_name}: {kpi.current_value} / {kpi.target_value} {kpi.unit}
                        </Typography>
                        <Typography variant="h6" color="primary">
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
                        sx={{ height: 8, borderRadius: 4 }}
                      />
                    </Box>

                    {kpi.owner && (
                      <Typography variant="caption" color="text.secondary" display="block" mt={2}>
                        Owner: {kpi.owner}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            )
          })}
        </Grid>
      )}

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleView}>
          <ViewIcon fontSize="small" sx={{ mr: 1 }} />
          View
        </MenuItem>
        <MenuItem onClick={handleEdit}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={handleDelete}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      <KPIFormDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false)
          setEditingKPI(null)
        }}
        onSuccess={() => {
          loadKPIs()
          setDialogOpen(false)
          setEditingKPI(null)
        }}
        kpi={editingKPI}
      />
    </Container>
  )
}
