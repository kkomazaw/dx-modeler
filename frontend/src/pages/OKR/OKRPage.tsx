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
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { okrApi } from '@/services/okrApi'
import { strategyApi } from '@/services/strategyApi'
import type { OKR, OKRStatus } from '@/types/okr'
import type { Strategy } from '@/types/strategy'
import { useAuthStore } from '@/store/auth/authStore'
import OKRFormDialog from '@/components/okr/OKRFormDialog'

const statusColors: Record<OKRStatus, 'default' | 'primary' | 'success' | 'secondary'> = {
  draft: 'default',
  active: 'primary',
  completed: 'success',
  cancelled: 'secondary',
}

export default function OKRPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [okrs, setOKRs] = useState<OKR[]>([])
  const [strategies, setStrategies] = useState<Strategy[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedOKR, setSelectedOKR] = useState<OKR | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingOKR, setEditingOKR] = useState<OKR | null>(null)

  const [filterStrategy, setFilterStrategy] = useState<string>('all')
  const [filterYear, setFilterYear] = useState<number>(new Date().getFullYear())
  const [filterQuarter, setFilterQuarter] = useState<string>('all')

  const currentQuarter = `Q${Math.floor((new Date().getMonth() / 3)) + 1}`
  const quarters = ['Q1', 'Q2', 'Q3', 'Q4']

  useEffect(() => {
    if (organizationId) {
      loadStrategies()
    }
  }, [organizationId])

  useEffect(() => {
    loadOKRs()
  }, [filterStrategy, filterYear, filterQuarter])

  const loadStrategies = async () => {
    try {
      const response = await strategyApi.listStrategies({
        organization_id: organizationId,
      })
      setStrategies(response.strategies)
    } catch (err: any) {
      console.error('Failed to load strategies:', err)
    }
  }

  const loadOKRs = async () => {
    try {
      setLoading(true)
      setError(null)

      const params: any = {
        year: filterYear,
      }

      if (filterStrategy !== 'all') {
        params.strategy_id = filterStrategy
      }

      if (filterQuarter !== 'all') {
        params.quarter = filterQuarter
      }

      const response = await okrApi.listOKRs(params)
      setOKRs(response.okrs)
    } catch (err: any) {
      setError(err.message || 'Failed to load OKRs')
    } finally {
      setLoading(false)
    }
  }

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, okr: OKR) => {
    event.stopPropagation()
    setAnchorEl(event.currentTarget)
    setSelectedOKR(okr)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedOKR(null)
  }

  const handleView = () => {
    if (selectedOKR) {
      navigate(`/okrs/${selectedOKR.id}`)
    }
    handleMenuClose()
  }

  const handleEdit = () => {
    if (selectedOKR) {
      setEditingOKR(selectedOKR)
      setDialogOpen(true)
    }
    handleMenuClose()
  }

  const handleDelete = async () => {
    if (selectedOKR && window.confirm(`Delete OKR "${selectedOKR.objective}"?`)) {
      try {
        await okrApi.deleteOKR(selectedOKR.id)
        await loadOKRs()
      } catch (err: any) {
        setError(err.message || 'Failed to delete OKR')
      }
    }
    handleMenuClose()
  }

  const handleCreate = () => {
    if (filterStrategy === 'all' && strategies.length > 0) {
      setFilterStrategy(strategies[0].id)
    }
    setEditingOKR(null)
    setDialogOpen(true)
  }

  const handleStrategyChange = (event: SelectChangeEvent) => {
    setFilterStrategy(event.target.value)
  }

  const handleYearChange = (event: SelectChangeEvent) => {
    setFilterYear(parseInt(event.target.value))
  }

  const handleQuarterChange = (event: SelectChangeEvent) => {
    setFilterQuarter(event.target.value)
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
            OKRs (Objectives and Key Results)
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreate}
          >
            New OKR
          </Button>
        </Box>
        <Typography variant="body1" color="text.secondary">
          Set ambitious objectives and track measurable key results to drive organizational success.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Strategy</InputLabel>
              <Select
                value={filterStrategy}
                label="Strategy"
                onChange={handleStrategyChange}
              >
                <MenuItem value="all">All Strategies</MenuItem>
                {strategies.map((strategy) => (
                  <MenuItem key={strategy.id} value={strategy.id}>
                    {strategy.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Year</InputLabel>
              <Select
                value={filterYear.toString()}
                label="Year"
                onChange={handleYearChange}
              >
                {[2024, 2025, 2026].map((year) => (
                  <MenuItem key={year} value={year.toString()}>
                    {year}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Quarter</InputLabel>
              <Select
                value={filterQuarter}
                label="Quarter"
                onChange={handleQuarterChange}
              >
                <MenuItem value="all">All Quarters</MenuItem>
                {quarters.map((quarter) => (
                  <MenuItem key={quarter} value={quarter}>
                    {quarter}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Box>

      {okrs.length === 0 ? (
        <Card>
          <CardContent>
            <Box textAlign="center" py={4}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No OKRs yet
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Get started by creating your first OKR
              </Typography>
              <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
                Create OKR
              </Button>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {okrs.map((okr) => (
            <Grid item xs={12} md={6} key={okr.id}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  '&:hover': { boxShadow: 3, cursor: 'pointer' },
                  transition: 'box-shadow 0.2s'
                }}
                onClick={() => navigate(`/okrs/${okr.id}`)}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Typography variant="h6" component="h2" sx={{ flexGrow: 1 }}>
                      {okr.objective}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, okr)}
                    >
                      <MoreVertIcon />
                    </IconButton>
                  </Box>

                  {okr.description && (
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {okr.description}
                    </Typography>
                  )}

                  <Box mb={2}>
                    <Chip
                      label={okr.status}
                      color={statusColors[okr.status]}
                      size="small"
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

                  <Box>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="caption" color="text.secondary">
                        Progress
                      </Typography>
                      <Typography variant="h6" color="primary">
                        {okr.progress}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={okr.progress}
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                  </Box>

                  {okr.key_results && okr.key_results.length > 0 && (
                    <Box mt={2}>
                      <Typography variant="caption" color="text.secondary">
                        {okr.key_results.length} Key Result{okr.key_results.length !== 1 ? 's' : ''}
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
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

      {(filterStrategy !== 'all' || editingOKR) && (
        <OKRFormDialog
          open={dialogOpen}
          onClose={() => {
            setDialogOpen(false)
            setEditingOKR(null)
          }}
          onSuccess={() => {
            loadOKRs()
            setDialogOpen(false)
            setEditingOKR(null)
          }}
          strategyId={editingOKR?.strategy_id || filterStrategy}
          okr={editingOKR}
        />
      )}
    </Container>
  )
}
