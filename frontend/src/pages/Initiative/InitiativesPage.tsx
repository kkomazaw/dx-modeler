import { useState, useEffect } from 'react'
import {
  Container,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  CardActions,
  Grid,
  Chip,
  LinearProgress,
  IconButton,
  Menu,
  MenuItem,
  Alert,
  CircularProgress,
} from '@mui/material'
import {
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { initiativeApi } from '@/services/initiativeApi'
import type { Initiative, InitiativeStatus, InitiativePriority } from '@/types/initiative'
import InitiativeFormDialog from '@/components/initiative/InitiativeFormDialog'

const statusColors: Record<InitiativeStatus, 'default' | 'info' | 'warning' | 'success' | 'error'> = {
  planned: 'default',
  in_progress: 'info',
  on_hold: 'warning',
  completed: 'success',
  cancelled: 'error',
}

const priorityColors: Record<InitiativePriority, 'default' | 'info' | 'warning' | 'error'> = {
  low: 'default',
  medium: 'info',
  high: 'warning',
  critical: 'error',
}

export default function InitiativesPage() {
  const navigate = useNavigate()
  const [initiatives, setInitiatives] = useState<Initiative[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedInitiative, setSelectedInitiative] = useState<Initiative | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingInitiative, setEditingInitiative] = useState<Initiative | null>(null)

  // TODO: Get organization_id from auth store
  const organizationId = '00000000-0000-0000-0000-000000000000'

  useEffect(() => {
    loadInitiatives()
  }, [])

  const loadInitiatives = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await initiativeApi.listInitiatives({
        organization_id: organizationId,
      })
      setInitiatives(response.initiatives)
    } catch (err: any) {
      setError(err.message || 'Failed to load initiatives')
    } finally {
      setLoading(false)
    }
  }

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, initiative: Initiative) => {
    setAnchorEl(event.currentTarget)
    setSelectedInitiative(initiative)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedInitiative(null)
  }

  const handleView = () => {
    if (selectedInitiative) {
      navigate(`/initiatives/${selectedInitiative.id}`)
    }
    handleMenuClose()
  }

  const handleEdit = () => {
    if (selectedInitiative) {
      setEditingInitiative(selectedInitiative)
      setDialogOpen(true)
    }
    handleMenuClose()
  }

  const handleDelete = async () => {
    if (selectedInitiative && window.confirm(`Delete initiative "${selectedInitiative.name}"?`)) {
      try {
        await initiativeApi.deleteInitiative(selectedInitiative.id)
        await loadInitiatives()
      } catch (err: any) {
        setError(err.message || 'Failed to delete initiative')
      }
    }
    handleMenuClose()
  }

  const handleCreate = () => {
    setEditingInitiative(null)
    setDialogOpen(true)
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
            Initiatives
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreate}
          >
            New Initiative
          </Button>
        </Box>
        <Typography variant="body1" color="text.secondary">
          Manage strategic initiatives that deliver business value and contribute to achieving OKRs.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {initiatives.length === 0 ? (
        <Card>
          <CardContent>
            <Box textAlign="center" py={4}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No initiatives yet
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Get started by creating your first initiative
              </Typography>
              <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
                Create Initiative
              </Button>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {initiatives.map((initiative) => (
            <Grid item xs={12} md={6} lg={4} key={initiative.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Typography variant="h6" component="h2" sx={{ flexGrow: 1 }}>
                      {initiative.name}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, initiative)}
                    >
                      <MoreVertIcon />
                    </IconButton>
                  </Box>

                  <Box mb={2}>
                    <Chip
                      label={initiative.status}
                      color={statusColors[initiative.status]}
                      size="small"
                      sx={{ mr: 1 }}
                    />
                    <Chip
                      label={initiative.priority}
                      color={priorityColors[initiative.priority]}
                      size="small"
                    />
                  </Box>

                  <Typography variant="body2" color="text.secondary" mb={2}>
                    {initiative.description}
                  </Typography>

                  <Box mb={1}>
                    <Typography variant="caption" color="text.secondary">
                      Progress: {initiative.progress}%
                    </Typography>
                    <LinearProgress
                      variant="determinate"
                      value={initiative.progress}
                      sx={{ mt: 0.5 }}
                    />
                  </Box>

                  {initiative.budget_allocated && (
                    <Typography variant="caption" color="text.secondary">
                      Budget: ${initiative.budget_spent?.toFixed(0) || 0} / ${initiative.budget_allocated.toFixed(0)}
                    </Typography>
                  )}
                </CardContent>

                <CardActions>
                  <Button size="small" onClick={() => navigate(`/initiatives/${initiative.id}`)}>
                    View Details
                  </Button>
                </CardActions>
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

      <InitiativeFormDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false)
          setEditingInitiative(null)
        }}
        onSuccess={() => {
          loadInitiatives()
          setDialogOpen(false)
          setEditingInitiative(null)
        }}
        initiative={editingInitiative}
      />
    </Container>
  )
}
