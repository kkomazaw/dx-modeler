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
} from '@mui/material'
import {
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Gavel as DecisionIcon,
  Person as PersonIcon,
  CalendarToday as CalendarIcon,
  Group as GroupIcon,
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { decisionApi } from '@/services/decisionApi'
import type { Decision, DecisionStatus, DecisionCategory, ImpactLevel } from '@/types/decision'
import { useAuthStore } from '@/store/auth/authStore'
import DecisionFormDialog from '@/components/decision/DecisionFormDialog'

const decisionStatusColors: Record<DecisionStatus, 'default' | 'primary' | 'info' | 'success' | 'warning' | 'error'> = {
  proposed: 'default',
  reviewing: 'info',
  decided: 'primary',
  approved: 'success',
  superseded: 'warning',
  rejected: 'error',
}

const impactLevelColors: Record<ImpactLevel, 'default' | 'info' | 'warning' | 'error'> = {
  low: 'default',
  medium: 'info',
  high: 'warning',
  critical: 'error',
}

export default function DecisionsPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [decisions, setDecisions] = useState<Decision[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedDecision, setSelectedDecision] = useState<Decision | null>(null)

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingDecision, setEditingDecision] = useState<Decision | null>(null)

  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [filterImpact, setFilterImpact] = useState<string>('all')

  useEffect(() => {
    if (organizationId) {
      loadDecisions()
    }
  }, [organizationId, filterStatus, filterCategory, filterImpact])

  const loadDecisions = async () => {
    try {
      setLoading(true)
      setError(null)

      const params: any = {
        organization_id: organizationId,
      }

      if (filterStatus !== 'all') {
        params.status = filterStatus
      }

      if (filterCategory !== 'all') {
        params.category = filterCategory
      }

      if (filterImpact !== 'all') {
        params.impact_level = filterImpact
      }

      const response = await decisionApi.listDecisions(params)
      setDecisions(response.decisions)
    } catch (err: any) {
      setError(err.message || 'Failed to load decisions')
    } finally {
      setLoading(false)
    }
  }

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, decision: Decision) => {
    event.stopPropagation()
    setAnchorEl(event.currentTarget)
    setSelectedDecision(decision)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedDecision(null)
  }

  const handleView = () => {
    if (selectedDecision) {
      navigate(`/decisions/${selectedDecision.id}`)
    }
    handleMenuClose()
  }

  const handleEdit = () => {
    if (selectedDecision) {
      setEditingDecision(selectedDecision)
      setDialogOpen(true)
    }
    handleMenuClose()
  }

  const handleDelete = async () => {
    if (selectedDecision && window.confirm(`Delete decision "${selectedDecision.title}"?`)) {
      try {
        await decisionApi.deleteDecision(selectedDecision.id)
        await loadDecisions()
      } catch (err: any) {
        setError(err.message || 'Failed to delete decision')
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
            Decision Log
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditingDecision(null)
              setDialogOpen(true)
            }}
          >
            New Decision
          </Button>
        </Box>
        <Typography variant="body1" color="text.secondary">
          Track and document important decisions with context, options, and outcomes.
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
              <InputLabel>Status</InputLabel>
              <Select
                value={filterStatus}
                label="Status"
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <MenuItem value="all">All Status</MenuItem>
                <MenuItem value="proposed">Proposed</MenuItem>
                <MenuItem value="reviewing">Reviewing</MenuItem>
                <MenuItem value="decided">Decided</MenuItem>
                <MenuItem value="approved">Approved</MenuItem>
                <MenuItem value="superseded">Superseded</MenuItem>
                <MenuItem value="rejected">Rejected</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Category</InputLabel>
              <Select
                value={filterCategory}
                label="Category"
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <MenuItem value="all">All Categories</MenuItem>
                <MenuItem value="technical">Technical</MenuItem>
                <MenuItem value="architectural">Architectural</MenuItem>
                <MenuItem value="product">Product</MenuItem>
                <MenuItem value="process">Process</MenuItem>
                <MenuItem value="organizational">Organizational</MenuItem>
                <MenuItem value="strategic">Strategic</MenuItem>
                <MenuItem value="vendor">Vendor</MenuItem>
                <MenuItem value="security">Security</MenuItem>
                <MenuItem value="compliance">Compliance</MenuItem>
                <MenuItem value="other">Other</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small">
              <InputLabel>Impact</InputLabel>
              <Select
                value={filterImpact}
                label="Impact"
                onChange={(e) => setFilterImpact(e.target.value)}
              >
                <MenuItem value="all">All Impact Levels</MenuItem>
                <MenuItem value="low">Low</MenuItem>
                <MenuItem value="medium">Medium</MenuItem>
                <MenuItem value="high">High</MenuItem>
                <MenuItem value="critical">Critical</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Box>

      {decisions.length === 0 ? (
        <Card>
          <CardContent>
            <Box textAlign="center" py={4}>
              <DecisionIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No decisions yet
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Start documenting important decisions with their context and rationale
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => {
                  setEditingDecision(null)
                  setDialogOpen(true)
                }}
              >
                Create Decision
              </Button>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {decisions.map((decision) => (
            <Grid item xs={12} md={6} key={decision.id}>
              <Card
                sx={{
                  '&:hover': { boxShadow: 3, cursor: 'pointer' },
                  transition: 'box-shadow 0.2s',
                }}
                onClick={() => navigate(`/decisions/${decision.id}`)}
              >
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Box display="flex" alignItems="center" gap={1} flexGrow={1}>
                      <DecisionIcon color="primary" />
                      <Typography variant="h6">
                        {decision.title}
                      </Typography>
                    </Box>
                    <IconButton size="small" onClick={(e) => handleMenuOpen(e, decision)}>
                      <MoreVertIcon />
                    </IconButton>
                  </Box>

                  <Typography variant="body2" color="text.secondary" paragraph>
                    {decision.context}
                  </Typography>

                  <Box display="flex" gap={0.5} flexWrap="wrap" mb={2}>
                    <Chip
                      label={decision.category.replace('_', ' ')}
                      size="small"
                      variant="outlined"
                    />
                    <Chip
                      label={decision.status.replace('_', ' ')}
                      color={decisionStatusColors[decision.status]}
                      size="small"
                    />
                    <Chip
                      label={`${decision.impact_level} impact`}
                      color={impactLevelColors[decision.impact_level]}
                      size="small"
                      variant="outlined"
                    />
                  </Box>

                  {decision.decision_maker && (
                    <Box display="flex" alignItems="center" gap={0.5} mb={0.5}>
                      <PersonIcon fontSize="small" sx={{ fontSize: '0.875rem' }} />
                      <Typography variant="caption" color="text.secondary">
                        Decision Maker: {decision.decision_maker}
                      </Typography>
                    </Box>
                  )}

                  {decision.stakeholders && decision.stakeholders.length > 0 && (
                    <Box display="flex" alignItems="center" gap={0.5} mb={0.5}>
                      <GroupIcon fontSize="small" sx={{ fontSize: '0.875rem' }} />
                      <Typography variant="caption" color="text.secondary">
                        {decision.stakeholders.length} stakeholder{decision.stakeholders.length !== 1 ? 's' : ''}
                      </Typography>
                    </Box>
                  )}

                  {decision.options_considered && decision.options_considered.length > 0 && (
                    <Typography variant="caption" color="primary" display="block" mb={0.5}>
                      {decision.options_considered.length} option{decision.options_considered.length !== 1 ? 's' : ''} considered
                    </Typography>
                  )}

                  {decision.decision_date && (
                    <Box display="flex" alignItems="center" gap={0.5} mt={1}>
                      <CalendarIcon fontSize="small" sx={{ fontSize: '0.875rem' }} />
                      <Typography variant="caption" color="text.secondary">
                        Decided: {new Date(decision.decision_date).toLocaleDateString()}
                      </Typography>
                    </Box>
                  )}

                  {decision.tags && decision.tags.length > 0 && (
                    <Box display="flex" gap={0.5} flexWrap="wrap" mt={1}>
                      {decision.tags.slice(0, 3).map((tag, idx) => (
                        <Chip
                          key={idx}
                          label={tag}
                          size="small"
                          variant="outlined"
                          sx={{ height: 18, fontSize: '0.65rem' }}
                        />
                      ))}
                      {decision.tags.length > 3 && (
                        <Chip
                          label={`+${decision.tags.length - 3}`}
                          size="small"
                          variant="outlined"
                          sx={{ height: 18, fontSize: '0.65rem' }}
                        />
                      )}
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
      <DecisionFormDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false)
          setEditingDecision(null)
        }}
        onSuccess={() => {
          loadDecisions()
          setDialogOpen(false)
          setEditingDecision(null)
        }}
        decision={editingDecision}
      />
    </Container>
  )
}
