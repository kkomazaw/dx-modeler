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
  Tabs,
  Tab,
} from '@mui/material'
import {
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  AccountTree as DependencyIcon,
  Block as BlockerIcon,
  ArrowForward as ArrowIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material'
import { dependencyApi, blockerApi } from '@/services/dependencyApi'
import type { Dependency, Blocker, DependencyStatus, BlockerSeverity, BlockerStatus } from '@/types/dependency'
import { useAuthStore } from '@/store/auth/authStore'
import DependencyFormDialog from '@/components/dependency/DependencyFormDialog'
import BlockerFormDialog from '@/components/dependency/BlockerFormDialog'

const dependencyStatusColors: Record<DependencyStatus, 'default' | 'primary' | 'success' | 'error'> = {
  active: 'primary',
  resolved: 'success',
  broken: 'error',
  obsolete: 'default',
}

const blockerSeverityColors: Record<BlockerSeverity, 'default' | 'info' | 'warning' | 'error'> = {
  low: 'default',
  medium: 'info',
  high: 'warning',
  critical: 'error',
}

const blockerStatusColors: Record<BlockerStatus, 'default' | 'primary' | 'success' | 'info' | 'error'> = {
  open: 'error',
  in_progress: 'primary',
  resolved: 'success',
  workaround: 'info',
  cancelled: 'default',
}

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

export default function DependenciesPage() {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [tabValue, setTabValue] = useState(0)
  const [dependencies, setDependencies] = useState<Dependency[]>([])
  const [blockers, setBlockers] = useState<Blocker[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [dependencyAnchorEl, setDependencyAnchorEl] = useState<null | HTMLElement>(null)
  const [blockerAnchorEl, setBlockerAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedDependency, setSelectedDependency] = useState<Dependency | null>(null)
  const [selectedBlocker, setSelectedBlocker] = useState<Blocker | null>(null)

  const [dependencyDialogOpen, setDependencyDialogOpen] = useState(false)
  const [blockerDialogOpen, setBlockerDialogOpen] = useState(false)
  const [editingDependency, setEditingDependency] = useState<Dependency | null>(null)
  const [editingBlocker, setEditingBlocker] = useState<Blocker | null>(null)

  const [filterDependencyStatus, setFilterDependencyStatus] = useState<string>('all')
  const [filterBlockerSeverity, setFilterBlockerSeverity] = useState<string>('all')
  const [filterBlockerStatus, setFilterBlockerStatus] = useState<string>('all')

  useEffect(() => {
    if (organizationId) {
      if (tabValue === 0) {
        loadDependencies()
      } else {
        loadBlockers()
      }
    }
  }, [organizationId, tabValue, filterDependencyStatus, filterBlockerSeverity, filterBlockerStatus])

  const loadDependencies = async () => {
    try {
      setLoading(true)
      setError(null)

      const params: any = {
        organization_id: organizationId,
      }

      if (filterDependencyStatus !== 'all') {
        params.status = filterDependencyStatus
      }

      const response = await dependencyApi.listDependencies(params)
      setDependencies(response.dependencies)
    } catch (err: any) {
      setError(err.message || 'Failed to load dependencies')
    } finally {
      setLoading(false)
    }
  }

  const loadBlockers = async () => {
    try {
      setLoading(true)
      setError(null)

      const params: any = {
        organization_id: organizationId,
      }

      if (filterBlockerSeverity !== 'all') {
        params.severity = filterBlockerSeverity
      }

      if (filterBlockerStatus !== 'all') {
        params.status = filterBlockerStatus
      }

      const response = await blockerApi.listBlockers(params)
      setBlockers(response.blockers)
    } catch (err: any) {
      setError(err.message || 'Failed to load blockers')
    } finally {
      setLoading(false)
    }
  }

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue)
  }

  // Dependency handlers
  const handleDependencyMenuOpen = (event: React.MouseEvent<HTMLElement>, dependency: Dependency) => {
    event.stopPropagation()
    setDependencyAnchorEl(event.currentTarget)
    setSelectedDependency(dependency)
  }

  const handleDependencyMenuClose = () => {
    setDependencyAnchorEl(null)
    setSelectedDependency(null)
  }

  const handleDependencyEdit = () => {
    if (selectedDependency) {
      setEditingDependency(selectedDependency)
      setDependencyDialogOpen(true)
    }
    handleDependencyMenuClose()
  }

  const handleDependencyDelete = async () => {
    if (selectedDependency && window.confirm('Delete this dependency?')) {
      try {
        await dependencyApi.deleteDependency(selectedDependency.id)
        await loadDependencies()
      } catch (err: any) {
        setError(err.message || 'Failed to delete dependency')
      }
    }
    handleDependencyMenuClose()
  }

  // Blocker handlers
  const handleBlockerMenuOpen = (event: React.MouseEvent<HTMLElement>, blocker: Blocker) => {
    event.stopPropagation()
    setBlockerAnchorEl(event.currentTarget)
    setSelectedBlocker(blocker)
  }

  const handleBlockerMenuClose = () => {
    setBlockerAnchorEl(null)
    setSelectedBlocker(null)
  }

  const handleBlockerEdit = () => {
    if (selectedBlocker) {
      setEditingBlocker(selectedBlocker)
      setBlockerDialogOpen(true)
    }
    handleBlockerMenuClose()
  }

  const handleBlockerDelete = async () => {
    if (selectedBlocker && window.confirm(`Delete blocker "${selectedBlocker.title}"?`)) {
      try {
        await blockerApi.deleteBlocker(selectedBlocker.id)
        await loadBlockers()
      } catch (err: any) {
        setError(err.message || 'Failed to delete blocker')
      }
    }
    handleBlockerMenuClose()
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
            Dependencies & Blockers
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              if (tabValue === 0) {
                setEditingDependency(null)
                setDependencyDialogOpen(true)
              } else {
                setEditingBlocker(null)
                setBlockerDialogOpen(true)
              }
            }}
          >
            {tabValue === 0 ? 'New Dependency' : 'New Blocker'}
          </Button>
        </Box>
        <Typography variant="body1" color="text.secondary">
          Track dependencies between work items and manage blockers.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label={`Dependencies (${dependencies.length})`} />
          <Tab label={`Blockers (${blockers.length})`} />
        </Tabs>
      </Box>

      <TabPanel value={tabValue} index={0}>
        <Box sx={{ mb: 3 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={filterDependencyStatus}
                  label="Status"
                  onChange={(e) => setFilterDependencyStatus(e.target.value)}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="resolved">Resolved</MenuItem>
                  <MenuItem value="broken">Broken</MenuItem>
                  <MenuItem value="obsolete">Obsolete</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>

        {dependencies.length === 0 ? (
          <Card>
            <CardContent>
              <Box textAlign="center" py={4}>
                <DependencyIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No dependencies yet
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={2}>
                  Track dependencies between initiatives, epics, and work items
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setEditingDependency(null)
                    setDependencyDialogOpen(true)
                  }}
                >
                  Create Dependency
                </Button>
              </Box>
            </CardContent>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {dependencies.map((dependency) => (
              <Grid item xs={12} md={6} key={dependency.id}>
                <Card sx={{ '&:hover': { boxShadow: 2 } }}>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Box flexGrow={1}>
                        <Box display="flex" alignItems="center" gap={1} mb={1}>
                          <Chip
                            label={dependency.source_entity_type.replace('_', ' ')}
                            size="small"
                            variant="outlined"
                          />
                          <Typography variant="body2" fontWeight="bold">
                            {dependency.source_entity_name || dependency.source_entity_id}
                          </Typography>
                        </Box>
                        <Box display="flex" alignItems="center" gap={1} my={1}>
                          <ArrowIcon color="action" />
                          <Chip
                            label={dependency.dependency_type.replace('_', ' ')}
                            size="small"
                            color="primary"
                          />
                        </Box>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Chip
                            label={dependency.target_entity_type.replace('_', ' ')}
                            size="small"
                            variant="outlined"
                          />
                          <Typography variant="body2" fontWeight="bold">
                            {dependency.target_entity_name || dependency.target_entity_id}
                          </Typography>
                        </Box>
                      </Box>
                      <IconButton size="small" onClick={(e) => handleDependencyMenuOpen(e, dependency)}>
                        <MoreVertIcon />
                      </IconButton>
                    </Box>

                    {dependency.description && (
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {dependency.description}
                      </Typography>
                    )}

                    <Box display="flex" gap={0.5} flexWrap="wrap">
                      <Chip
                        label={dependency.status.replace('_', ' ')}
                        color={dependencyStatusColors[dependency.status]}
                        size="small"
                      />
                    </Box>

                    {dependency.impact && (
                      <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                        Impact: {dependency.impact}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <Box sx={{ mb: 3 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Severity</InputLabel>
                <Select
                  value={filterBlockerSeverity}
                  label="Severity"
                  onChange={(e) => setFilterBlockerSeverity(e.target.value)}
                >
                  <MenuItem value="all">All Severities</MenuItem>
                  <MenuItem value="low">Low</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                  <MenuItem value="critical">Critical</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={filterBlockerStatus}
                  label="Status"
                  onChange={(e) => setFilterBlockerStatus(e.target.value)}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="open">Open</MenuItem>
                  <MenuItem value="in_progress">In Progress</MenuItem>
                  <MenuItem value="resolved">Resolved</MenuItem>
                  <MenuItem value="workaround">Workaround</MenuItem>
                  <MenuItem value="cancelled">Cancelled</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>

        {blockers.length === 0 ? (
          <Card>
            <CardContent>
              <Box textAlign="center" py={4}>
                <BlockerIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No blockers yet
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={2}>
                  Track blockers that prevent progress on work items
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setEditingBlocker(null)
                    setBlockerDialogOpen(true)
                  }}
                >
                  Create Blocker
                </Button>
              </Box>
            </CardContent>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {blockers.map((blocker) => (
              <Grid item xs={12} md={6} key={blocker.id}>
                <Card sx={{ '&:hover': { boxShadow: 2 } }}>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Box display="flex" alignItems="center" gap={1} flexGrow={1}>
                        <BlockerIcon color="error" />
                        <Typography variant="h6">
                          {blocker.title}
                        </Typography>
                      </Box>
                      <IconButton size="small" onClick={(e) => handleBlockerMenuOpen(e, blocker)}>
                        <MoreVertIcon />
                      </IconButton>
                    </Box>

                    <Typography variant="body2" color="text.secondary" paragraph>
                      {blocker.description}
                    </Typography>

                    <Box display="flex" gap={0.5} flexWrap="wrap" mb={1}>
                      <Chip
                        label={blocker.entity_type.replace('_', ' ')}
                        size="small"
                        variant="outlined"
                      />
                      <Chip
                        label={blocker.severity}
                        color={blockerSeverityColors[blocker.severity]}
                        size="small"
                      />
                      <Chip
                        label={blocker.status.replace('_', ' ')}
                        color={blockerStatusColors[blocker.status]}
                        size="small"
                      />
                    </Box>

                    {blocker.blocked_by && (
                      <Typography variant="caption" color="text.secondary" display="block">
                        Blocked by: {blocker.blocked_by}
                      </Typography>
                    )}

                    {blocker.owner && (
                      <Typography variant="caption" color="text.secondary" display="block">
                        Owner: {blocker.owner}
                      </Typography>
                    )}

                    {blocker.identified_date && (
                      <Box display="flex" alignItems="center" gap={0.5} mt={1}>
                        <CalendarIcon fontSize="small" sx={{ fontSize: '0.875rem' }} />
                        <Typography variant="caption" color="text.secondary">
                          Identified: {new Date(blocker.identified_date).toLocaleDateString()}
                        </Typography>
                      </Box>
                    )}

                    {blocker.workaround && (
                      <Alert severity="info" sx={{ mt: 1 }}>
                        Workaround available
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </TabPanel>

      {/* Dependency Menu */}
      <Menu anchorEl={dependencyAnchorEl} open={Boolean(dependencyAnchorEl)} onClose={handleDependencyMenuClose}>
        <MenuItem onClick={handleDependencyEdit}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={handleDependencyDelete}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* Blocker Menu */}
      <Menu anchorEl={blockerAnchorEl} open={Boolean(blockerAnchorEl)} onClose={handleBlockerMenuClose}>
        <MenuItem onClick={handleBlockerEdit}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={handleBlockerDelete}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* Dialogs */}
      <DependencyFormDialog
        open={dependencyDialogOpen}
        onClose={() => {
          setDependencyDialogOpen(false)
          setEditingDependency(null)
        }}
        onSuccess={() => {
          loadDependencies()
          setDependencyDialogOpen(false)
          setEditingDependency(null)
        }}
        dependency={editingDependency}
      />

      <BlockerFormDialog
        open={blockerDialogOpen}
        onClose={() => {
          setBlockerDialogOpen(false)
          setEditingBlocker(null)
        }}
        onSuccess={() => {
          loadBlockers()
          setBlockerDialogOpen(false)
          setEditingBlocker(null)
        }}
        blocker={editingBlocker}
      />
    </Container>
  )
}
