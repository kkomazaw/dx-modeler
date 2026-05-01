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
  LinearProgress,
} from '@mui/material'
import {
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Stream as StreamIcon,
  Person as PersonIcon,
  Group as GroupIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { workstreamApi } from '@/services/workstreamApi'
import type { Workstream, WorkstreamStatus, WorkstreamPriority } from '@/types/workstream'
import { useAuthStore } from '@/store/auth/authStore'
import WorkstreamFormDialog from '@/components/workstream/WorkstreamFormDialog'

const workstreamStatusColors: Record<WorkstreamStatus, 'default' | 'primary' | 'warning' | 'success' | 'error'> = {
  not_started: 'default',
  in_progress: 'primary',
  on_hold: 'warning',
  completed: 'success',
  cancelled: 'error',
}

const workstreamPriorityColors: Record<WorkstreamPriority, 'default' | 'info' | 'warning' | 'error'> = {
  low: 'default',
  medium: 'info',
  high: 'warning',
  critical: 'error',
}

export default function WorkstreamsPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [workstreams, setWorkstreams] = useState<Workstream[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedWorkstream, setSelectedWorkstream] = useState<Workstream | null>(null)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingWorkstream, setEditingWorkstream] = useState<Workstream | null>(null)

  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterPriority, setFilterPriority] = useState<string>('all')

  useEffect(() => {
    if (organizationId) {
      loadWorkstreams()
    }
  }, [organizationId, filterStatus, filterPriority])

  const loadWorkstreams = async () => {
    try {
      setLoading(true)
      setError(null)

      const params: any = {
        organization_id: organizationId,
      }

      if (filterStatus !== 'all') {
        params.status = filterStatus
      }

      if (filterPriority !== 'all') {
        params.priority = filterPriority
      }

      const response = await workstreamApi.listWorkstreams(params)
      setWorkstreams(response.workstreams)
    } catch (err: any) {
      setError(err.message || 'Failed to load workstreams')
    } finally {
      setLoading(false)
    }
  }

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, workstream: Workstream) => {
    event.stopPropagation()
    setAnchorEl(event.currentTarget)
    setSelectedWorkstream(workstream)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedWorkstream(null)
  }

  const handleView = () => {
    if (selectedWorkstream) {
      navigate(`/workstreams/${selectedWorkstream.id}`)
    }
    handleMenuClose()
  }

  const handleEdit = () => {
    if (selectedWorkstream) {
      setEditingWorkstream(selectedWorkstream)
      setDialogOpen(true)
    }
    handleMenuClose()
  }

  const handleDelete = async () => {
    if (selectedWorkstream && window.confirm(`Delete workstream "${selectedWorkstream.name}"?`)) {
      try {
        await workstreamApi.deleteWorkstream(selectedWorkstream.id)
        await loadWorkstreams()
      } catch (err: any) {
        setError(err.message || 'Failed to delete workstream')
      }
    }
    handleMenuClose()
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
            Workstreams
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditingWorkstream(null)
              setDialogOpen(true)
            }}
          >
            New Workstream
          </Button>
        </Box>
        <Typography variant="body1" color="text.secondary">
          Organize and track work across initiatives and epics.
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
              <InputLabel>Status</InputLabel>
              <Select
                value={filterStatus}
                label="Status"
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <MenuItem value="all">All Status</MenuItem>
                <MenuItem value="not_started">Not Started</MenuItem>
                <MenuItem value="in_progress">In Progress</MenuItem>
                <MenuItem value="on_hold">On Hold</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Priority</InputLabel>
              <Select
                value={filterPriority}
                label="Priority"
                onChange={(e) => setFilterPriority(e.target.value)}
              >
                <MenuItem value="all">All Priorities</MenuItem>
                <MenuItem value="low">Low</MenuItem>
                <MenuItem value="medium">Medium</MenuItem>
                <MenuItem value="high">High</MenuItem>
                <MenuItem value="critical">Critical</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Box>

      {workstreams.length === 0 ? (
        <Card>
          <CardContent>
            <Box textAlign="center" py={4}>
              <StreamIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No workstreams yet
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Create workstreams to organize user stories and tasks
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => {
                  setEditingWorkstream(null)
                  setDialogOpen(true)
                }}
              >
                Create Workstream
              </Button>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {workstreams.map((workstream) => (
            <Grid item xs={12} md={6} lg={4} key={workstream.id}>
              <Card
                sx={{
                  height: '100%',
                  '&:hover': { boxShadow: 3, cursor: 'pointer' },
                  transition: 'box-shadow 0.2s',
                }}
                onClick={() => navigate(`/workstreams/${workstream.id}`)}
              >
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Box display="flex" alignItems="center" gap={1} flexGrow={1}>
                      <StreamIcon color="primary" />
                      <Typography variant="h6" component="h2">
                        {workstream.name}
                      </Typography>
                    </Box>
                    <IconButton size="small" onClick={(e) => handleMenuOpen(e, workstream)}>
                      <MoreVertIcon />
                    </IconButton>
                  </Box>

                  {workstream.description && (
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {workstream.description}
                    </Typography>
                  )}

                  <Box mb={2} display="flex" gap={0.5} flexWrap="wrap">
                    <Chip
                      label={workstream.status.replace('_', ' ')}
                      color={workstreamStatusColors[workstream.status]}
                      size="small"
                    />
                    <Chip
                      label={workstream.priority}
                      color={workstreamPriorityColors[workstream.priority]}
                      size="small"
                      variant="outlined"
                    />
                  </Box>

                  <Box mb={2}>
                    <Box display="flex" justifyContent="space-between" mb={0.5}>
                      <Typography variant="caption" color="text.secondary">
                        Progress
                      </Typography>
                      <Typography variant="caption" fontWeight="bold">
                        {workstream.progress}%
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={workstream.progress}
                      sx={{ height: 6, borderRadius: 3 }}
                    />
                  </Box>

                  {workstream.owner && (
                    <Box display="flex" alignItems="center" gap={0.5} mb={0.5}>
                      <PersonIcon fontSize="small" sx={{ fontSize: '0.875rem' }} />
                      <Typography variant="caption" color="text.secondary">
                        Owner: {workstream.owner}
                      </Typography>
                    </Box>
                  )}

                  {workstream.stories && workstream.stories.length > 0 && (
                    <Box display="flex" alignItems="center" gap={0.5} mb={0.5}>
                      <Typography variant="caption" color="primary">
                        {workstream.stories.length} user {workstream.stories.length !== 1 ? 'stories' : 'story'}
                      </Typography>
                    </Box>
                  )}

                  {(workstream.total_story_points !== undefined || workstream.completed_story_points !== undefined) && (
                    <Box display="flex" alignItems="center" gap={0.5} mb={0.5}>
                      <Typography variant="caption" color="text.secondary">
                        Story Points: {workstream.completed_story_points || 0} / {workstream.total_story_points || 0}
                      </Typography>
                    </Box>
                  )}

                  {workstream.start_date && (
                    <Box display="flex" alignItems="center" gap={0.5} mt={1}>
                      <CalendarIcon fontSize="small" sx={{ fontSize: '0.875rem' }} />
                      <Typography variant="caption" color="text.secondary">
                        {new Date(workstream.start_date).toLocaleDateString()}
                        {workstream.end_date && ` - ${new Date(workstream.end_date).toLocaleDateString()}`}
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Menu */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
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

      {/* Dialog */}
      <WorkstreamFormDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false)
          setEditingWorkstream(null)
        }}
        onSuccess={() => {
          loadWorkstreams()
          setDialogOpen(false)
          setEditingWorkstream(null)
        }}
        workstream={editingWorkstream}
      />
    </Container>
  )
}
