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
  EmojiEvents as RetroIcon,
  CalendarToday as CalendarIcon,
  Group as GroupIcon,
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { retrospectiveApi } from '@/services/retrospectiveApi'
import type { Retrospective, RetrospectiveStatus } from '@/types/retrospective'
import { useAuthStore } from '@/store/auth/authStore'
import RetrospectiveFormDialog from '@/components/retrospective/RetrospectiveFormDialog'

const statusColors: Record<RetrospectiveStatus, 'default' | 'primary' | 'success' | 'error'> = {
  planned: 'default',
  in_progress: 'primary',
  completed: 'success',
  cancelled: 'error',
}

export default function RetrospectivesPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [retrospectives, setRetrospectives] = useState<Retrospective[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedRetro, setSelectedRetro] = useState<Retrospective | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingRetro, setEditingRetro] = useState<Retrospective | null>(null)

  const [filterStatus, setFilterStatus] = useState<string>('all')

  useEffect(() => {
    if (organizationId) {
      loadRetrospectives()
    }
  }, [organizationId, filterStatus])

  const loadRetrospectives = async () => {
    try {
      setLoading(true)
      setError(null)

      const params: any = {
        organization_id: organizationId,
      }

      if (filterStatus !== 'all') {
        params.status = filterStatus
      }

      const response = await retrospectiveApi.listRetrospectives(params)
      setRetrospectives(response.retrospectives)
    } catch (err: any) {
      setError(err.message || 'Failed to load retrospectives')
    } finally {
      setLoading(false)
    }
  }

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, retro: Retrospective) => {
    event.stopPropagation()
    setAnchorEl(event.currentTarget)
    setSelectedRetro(retro)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedRetro(null)
  }

  const handleView = () => {
    if (selectedRetro) {
      navigate(`/retrospectives/${selectedRetro.id}`)
    }
    handleMenuClose()
  }

  const handleEdit = () => {
    if (selectedRetro) {
      setEditingRetro(selectedRetro)
      setDialogOpen(true)
    }
    handleMenuClose()
  }

  const handleDelete = async () => {
    if (selectedRetro && window.confirm(`Delete retrospective "${selectedRetro.title}"?`)) {
      try {
        await retrospectiveApi.deleteRetrospective(selectedRetro.id)
        await loadRetrospectives()
      } catch (err: any) {
        setError(err.message || 'Failed to delete retrospective')
      }
    }
    handleMenuClose()
  }

  const handleCreate = () => {
    setEditingRetro(null)
    setDialogOpen(true)
  }

  const handleStatusChange = (event: SelectChangeEvent) => {
    setFilterStatus(event.target.value)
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
            Retrospectives
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreate}
          >
            New Retrospective
          </Button>
        </Box>
        <Typography variant="body1" color="text.secondary">
          Reflect on your team's work and identify opportunities for continuous improvement.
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
                onChange={handleStatusChange}
              >
                <MenuItem value="all">All Status</MenuItem>
                <MenuItem value="planned">Planned</MenuItem>
                <MenuItem value="in_progress">In Progress</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
                <MenuItem value="cancelled">Cancelled</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Box>

      {retrospectives.length === 0 ? (
        <Card>
          <CardContent>
            <Box textAlign="center" py={4}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No retrospectives yet
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Get started by creating your first retrospective session
              </Typography>
              <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
                Create Retrospective
              </Button>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {retrospectives.map((retro) => (
            <Grid item xs={12} md={6} lg={4} key={retro.id}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  '&:hover': { boxShadow: 3, cursor: 'pointer' },
                  transition: 'box-shadow 0.2s',
                }}
                onClick={() => navigate(`/retrospectives/${retro.id}`)}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Box display="flex" alignItems="center" gap={1} flexGrow={1}>
                      <RetroIcon color="primary" />
                      <Typography variant="h6" component="h2">
                        {retro.title}
                      </Typography>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, retro)}
                    >
                      <MoreVertIcon />
                    </IconButton>
                  </Box>

                  {retro.description && (
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {retro.description}
                    </Typography>
                  )}

                  <Box mb={2}>
                    <Chip
                      label={retro.status.replace('_', ' ')}
                      color={statusColors[retro.status]}
                      size="small"
                      sx={{ mr: 1 }}
                    />
                  </Box>

                  <Box display="flex" alignItems="center" gap={0.5} mb={1}>
                    <CalendarIcon fontSize="small" sx={{ fontSize: '0.875rem', color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      {new Date(retro.date).toLocaleDateString()}
                    </Typography>
                  </Box>

                  {retro.facilitator && (
                    <Box display="flex" alignItems="center" gap={0.5} mb={1}>
                      <Typography variant="caption" color="text.secondary">
                        Facilitator: {retro.facilitator}
                      </Typography>
                    </Box>
                  )}

                  {retro.participants && retro.participants.length > 0 && (
                    <Box display="flex" alignItems="center" gap={0.5}>
                      <GroupIcon fontSize="small" sx={{ fontSize: '0.875rem', color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary">
                        {retro.participants.length} participant{retro.participants.length !== 1 ? 's' : ''}
                      </Typography>
                    </Box>
                  )}

                  {retro.items && retro.items.length > 0 && (
                    <Box mt={2} pt={2} borderTop={1} borderColor="divider">
                      <Typography variant="caption" color="text.secondary">
                        {retro.items.length} item{retro.items.length !== 1 ? 's' : ''} discussed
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

      <RetrospectiveFormDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false)
          setEditingRetro(null)
        }}
        onSuccess={() => {
          loadRetrospectives()
          setDialogOpen(false)
          setEditingRetro(null)
        }}
        retrospective={editingRetro}
      />
    </Container>
  )
}
