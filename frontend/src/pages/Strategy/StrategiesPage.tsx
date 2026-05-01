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
import { strategyApi } from '@/services/strategyApi'
import type { Strategy, StrategyStatus } from '@/types/strategy'
import { useAuthStore } from '@/store/auth/authStore'
import StrategyFormDialog from '@/components/strategy/StrategyFormDialog'

const statusColors: Record<StrategyStatus, 'default' | 'primary' | 'secondary'> = {
  draft: 'default',
  active: 'primary',
  archived: 'secondary',
}

export default function StrategiesPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [strategies, setStrategies] = useState<Strategy[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedStrategy, setSelectedStrategy] = useState<Strategy | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingStrategy, setEditingStrategy] = useState<Strategy | null>(null)

  useEffect(() => {
    if (organizationId) {
      loadStrategies()
    }
  }, [organizationId])

  const loadStrategies = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await strategyApi.listStrategies({
        organization_id: organizationId,
      })
      setStrategies(response.strategies)
    } catch (err: any) {
      setError(err.message || 'Failed to load strategies')
    } finally {
      setLoading(false)
    }
  }

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, strategy: Strategy) => {
    setAnchorEl(event.currentTarget)
    setSelectedStrategy(strategy)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedStrategy(null)
  }

  const handleView = () => {
    if (selectedStrategy) {
      navigate(`/strategies/${selectedStrategy.id}`)
    }
    handleMenuClose()
  }

  const handleEdit = () => {
    if (selectedStrategy) {
      setEditingStrategy(selectedStrategy)
      setDialogOpen(true)
    }
    handleMenuClose()
  }

  const handleDelete = async () => {
    if (selectedStrategy && window.confirm(`Delete strategy "${selectedStrategy.name}"?`)) {
      try {
        await strategyApi.deleteStrategy(selectedStrategy.id)
        await loadStrategies()
      } catch (err: any) {
        setError(err.message || 'Failed to delete strategy')
      }
    }
    handleMenuClose()
  }

  const handleCreate = () => {
    setEditingStrategy(null)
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
            Digital Strategies
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreate}
          >
            New Strategy
          </Button>
        </Box>
        <Typography variant="body1" color="text.secondary">
          Define and manage your organization's digital transformation strategies. Each strategy provides the foundation for OKRs and initiatives.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {strategies.length === 0 ? (
        <Card>
          <CardContent>
            <Box textAlign="center" py={4}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No strategies yet
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Get started by creating your first digital transformation strategy
              </Typography>
              <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
                Create Strategy
              </Button>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {strategies.map((strategy) => (
            <Grid item xs={12} md={6} lg={4} key={strategy.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Typography variant="h6" component="h2" sx={{ flexGrow: 1 }}>
                      {strategy.name}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, strategy)}
                    >
                      <MoreVertIcon />
                    </IconButton>
                  </Box>

                  <Box mb={2}>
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

                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Vision
                  </Typography>
                  <Typography variant="body2" paragraph>
                    {strategy.vision}
                  </Typography>

                  {strategy.mission && (
                    <>
                      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                        Mission
                      </Typography>
                      <Typography variant="body2" paragraph>
                        {strategy.mission}
                      </Typography>
                    </>
                  )}

                  {(strategy.start_date || strategy.end_date) && (
                    <Box mt={2}>
                      <Typography variant="caption" color="text.secondary">
                        {strategy.start_date && `Start: ${new Date(strategy.start_date).toLocaleDateString()}`}
                        {strategy.start_date && strategy.end_date && ' • '}
                        {strategy.end_date && `End: ${new Date(strategy.end_date).toLocaleDateString()}`}
                      </Typography>
                    </Box>
                  )}
                </CardContent>

                <CardActions>
                  <Button size="small" onClick={() => navigate(`/strategies/${strategy.id}`)}>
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

      <StrategyFormDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false)
          setEditingStrategy(null)
        }}
        onSuccess={() => {
          loadStrategies()
          setDialogOpen(false)
          setEditingStrategy(null)
        }}
        strategy={editingStrategy}
      />
    </Container>
  )
}
