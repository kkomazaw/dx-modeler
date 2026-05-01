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
  Computer as ComputerIcon,
  Phone as PhoneIcon,
  Api as ApiIcon,
  Storage as StorageIcon,
  Cloud as CloudIcon,
  Assessment as AssessmentIcon,
  Category as CategoryIcon,
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { systemApi } from '@/services/systemApi'
import type { System, SystemStatus, SystemType, SystemHealthStatus } from '@/types/system'
import { useAuthStore } from '@/store/auth/authStore'
import SystemFormDialog from '@/components/system/SystemFormDialog'

const statusColors: Record<SystemStatus, 'default' | 'success' | 'warning' | 'error'> = {
  active: 'success',
  planned: 'default',
  deprecated: 'warning',
  retired: 'error',
}

const healthColors: Record<SystemHealthStatus, 'success' | 'warning' | 'error' | 'default'> = {
  healthy: 'success',
  warning: 'warning',
  critical: 'error',
  unknown: 'default',
}

const systemTypeIcons: Record<SystemType, React.ReactElement> = {
  web_application: <ComputerIcon />,
  mobile_application: <PhoneIcon />,
  api: <ApiIcon />,
  database: <StorageIcon />,
  infrastructure: <CloudIcon />,
  analytics: <AssessmentIcon />,
  other: <CategoryIcon />,
}

export default function SystemsPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [systems, setSystems] = useState<System[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedSystem, setSelectedSystem] = useState<System | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingSystem, setEditingSystem] = useState<System | null>(null)

  const [filterType, setFilterType] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterHealth, setFilterHealth] = useState<string>('all')

  useEffect(() => {
    if (organizationId) {
      loadSystems()
    }
  }, [organizationId, filterType, filterStatus, filterHealth])

  const loadSystems = async () => {
    try {
      setLoading(true)
      setError(null)

      const params: any = {
        organization_id: organizationId,
      }

      if (filterType !== 'all') {
        params.type = filterType
      }

      if (filterStatus !== 'all') {
        params.status = filterStatus
      }

      if (filterHealth !== 'all') {
        params.health_status = filterHealth
      }

      const response = await systemApi.listSystems(params)
      setSystems(response.systems)
    } catch (err: any) {
      setError(err.message || 'Failed to load systems')
    } finally {
      setLoading(false)
    }
  }

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, system: System) => {
    event.stopPropagation()
    setAnchorEl(event.currentTarget)
    setSelectedSystem(system)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedSystem(null)
  }

  const handleView = () => {
    if (selectedSystem) {
      navigate(`/systems/${selectedSystem.id}`)
    }
    handleMenuClose()
  }

  const handleEdit = () => {
    if (selectedSystem) {
      setEditingSystem(selectedSystem)
      setDialogOpen(true)
    }
    handleMenuClose()
  }

  const handleDelete = async () => {
    if (selectedSystem && window.confirm(`Delete system "${selectedSystem.name}"?`)) {
      try {
        await systemApi.deleteSystem(selectedSystem.id)
        await loadSystems()
      } catch (err: any) {
        setError(err.message || 'Failed to delete system')
      }
    }
    handleMenuClose()
  }

  const handleCreate = () => {
    setEditingSystem(null)
    setDialogOpen(true)
  }

  const handleTypeChange = (event: SelectChangeEvent) => {
    setFilterType(event.target.value)
  }

  const handleStatusChange = (event: SelectChangeEvent) => {
    setFilterStatus(event.target.value)
  }

  const handleHealthChange = (event: SelectChangeEvent) => {
    setFilterHealth(event.target.value)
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
            System Portfolio
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreate}
          >
            New System
          </Button>
        </Box>
        <Typography variant="body1" color="text.secondary">
          Manage your technology systems and applications portfolio.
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
              <InputLabel>Type</InputLabel>
              <Select
                value={filterType}
                label="Type"
                onChange={handleTypeChange}
              >
                <MenuItem value="all">All Types</MenuItem>
                <MenuItem value="web_application">Web Application</MenuItem>
                <MenuItem value="mobile_application">Mobile Application</MenuItem>
                <MenuItem value="api">API</MenuItem>
                <MenuItem value="database">Database</MenuItem>
                <MenuItem value="infrastructure">Infrastructure</MenuItem>
                <MenuItem value="analytics">Analytics</MenuItem>
                <MenuItem value="other">Other</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Status</InputLabel>
              <Select
                value={filterStatus}
                label="Status"
                onChange={handleStatusChange}
              >
                <MenuItem value="all">All Status</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="planned">Planned</MenuItem>
                <MenuItem value="deprecated">Deprecated</MenuItem>
                <MenuItem value="retired">Retired</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Health</InputLabel>
              <Select
                value={filterHealth}
                label="Health"
                onChange={handleHealthChange}
              >
                <MenuItem value="all">All Health Status</MenuItem>
                <MenuItem value="healthy">Healthy</MenuItem>
                <MenuItem value="warning">Warning</MenuItem>
                <MenuItem value="critical">Critical</MenuItem>
                <MenuItem value="unknown">Unknown</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Box>

      {systems.length === 0 ? (
        <Card>
          <CardContent>
            <Box textAlign="center" py={4}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No systems yet
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Get started by adding your first system to the portfolio
              </Typography>
              <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
                Add System
              </Button>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {systems.map((system) => (
            <Grid item xs={12} md={6} lg={4} key={system.id}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  '&:hover': { boxShadow: 3, cursor: 'pointer' },
                  transition: 'box-shadow 0.2s'
                }}
                onClick={() => navigate(`/systems/${system.id}`)}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Box display="flex" alignItems="center" gap={1} flexGrow={1}>
                      <Box sx={{ color: 'primary.main' }}>
                        {systemTypeIcons[system.type]}
                      </Box>
                      <Typography variant="h6" component="h2">
                        {system.name}
                      </Typography>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, system)}
                    >
                      <MoreVertIcon />
                    </IconButton>
                  </Box>

                  {system.description && (
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {system.description}
                    </Typography>
                  )}

                  <Box mb={2} display="flex" gap={0.5} flexWrap="wrap">
                    <Chip
                      label={system.status.replace('_', ' ')}
                      color={statusColors[system.status]}
                      size="small"
                    />
                    <Chip
                      label={system.health_status}
                      color={healthColors[system.health_status]}
                      size="small"
                    />
                    <Chip
                      label={system.type.replace('_', ' ')}
                      size="small"
                      variant="outlined"
                    />
                  </Box>

                  {system.owner && (
                    <Typography variant="caption" color="text.secondary" display="block">
                      Owner: {system.owner}
                    </Typography>
                  )}

                  {system.tech_stack && system.tech_stack.length > 0 && (
                    <Box mt={1}>
                      <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                        Tech Stack:
                      </Typography>
                      <Box display="flex" gap={0.5} flexWrap="wrap">
                        {system.tech_stack.slice(0, 3).map((tech, index) => (
                          <Chip
                            key={index}
                            label={tech}
                            size="small"
                            variant="outlined"
                            sx={{ height: 20, fontSize: '0.7rem' }}
                          />
                        ))}
                        {system.tech_stack.length > 3 && (
                          <Chip
                            label={`+${system.tech_stack.length - 3}`}
                            size="small"
                            variant="outlined"
                            sx={{ height: 20, fontSize: '0.7rem' }}
                          />
                        )}
                      </Box>
                    </Box>
                  )}

                  {system.metrics && (
                    <Box mt={2} pt={2} borderTop={1} borderColor="divider">
                      {system.metrics.uptime !== undefined && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          Uptime: {system.metrics.uptime}%
                        </Typography>
                      )}
                      {system.metrics.user_count !== undefined && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          Users: {system.metrics.user_count.toLocaleString()}
                        </Typography>
                      )}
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

      <SystemFormDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false)
          setEditingSystem(null)
        }}
        onSuccess={() => {
          loadSystems()
          setDialogOpen(false)
          setEditingSystem(null)
        }}
        system={editingSystem}
      />
    </Container>
  )
}
