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
  List,
  ListItem,
  ListItemText,
  IconButton,
} from '@mui/material'
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  MoreVert as MoreVertIcon,
} from '@mui/icons-material'
import { okrApi, keyResultApi } from '@/services/okrApi'
import { initiativeApi } from '@/services/initiativeApi'
import type { OKR, KeyResult, OKRStatus, KeyResultStatus } from '@/types/okr'
import type { Initiative } from '@/types/initiative'
import OKRFormDialog from '@/components/okr/OKRFormDialog'
import KeyResultFormDialog from '@/components/okr/KeyResultFormDialog'

const statusColors: Record<OKRStatus, 'default' | 'primary' | 'success' | 'secondary'> = {
  draft: 'default',
  active: 'primary',
  completed: 'success',
  cancelled: 'secondary',
}

const krStatusColors: Record<KeyResultStatus, 'default' | 'primary' | 'warning' | 'success'> = {
  on_track: 'success',
  at_risk: 'warning',
  behind: 'default',
  completed: 'primary',
}

export default function OKRDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [okr, setOKR] = useState<OKR | null>(null)
  const [keyResults, setKeyResults] = useState<KeyResult[]>([])
  const [initiatives, setInitiatives] = useState<Initiative[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [krDialogOpen, setKrDialogOpen] = useState(false)
  const [editingKeyResult, setEditingKeyResult] = useState<KeyResult | null>(null)

  useEffect(() => {
    if (id) {
      loadOKR()
      loadKeyResults()
      loadInitiatives()
    }
  }, [id])

  const loadOKR = async () => {
    if (!id) return

    try {
      setLoading(true)
      setError(null)
      const data = await okrApi.getOKR(id)
      setOKR(data)
    } catch (err: any) {
      setError(err.message || 'Failed to load OKR')
    } finally {
      setLoading(false)
    }
  }

  const loadKeyResults = async () => {
    if (!id) return

    try {
      const response = await keyResultApi.listKeyResults({ okr_id: id })
      setKeyResults(response.key_results)
    } catch (err: any) {
      console.error('Failed to load key results:', err)
    }
  }

  const loadInitiatives = async () => {
    if (!id) return

    try {
      // Note: This assumes we have organization_id available
      // In production, you might want to get this from the OKR data
      const response = await initiativeApi.listInitiatives({
        organization_id: okr?.strategy_id || '',
        okr_id: id,
      })
      setInitiatives(response.initiatives)
    } catch (err: any) {
      console.error('Failed to load initiatives:', err)
    }
  }

  const handleDelete = async () => {
    if (!okr) return

    if (window.confirm(`Delete OKR "${okr.objective}"?`)) {
      try {
        await okrApi.deleteOKR(okr.id)
        navigate('/okrs')
      } catch (err: any) {
        setError(err.message || 'Failed to delete OKR')
      }
    }
  }

  const handleDeleteKeyResult = async (krId: string) => {
    if (window.confirm('Delete this key result?')) {
      try {
        await keyResultApi.deleteKeyResult(krId)
        await loadKeyResults()
        await loadOKR() // Reload to update progress
      } catch (err: any) {
        setError(err.message || 'Failed to delete key result')
      }
    }
  }

  const calculateKeyResultProgress = (kr: KeyResult): number => {
    if (kr.baseline_value === undefined || kr.baseline_value === null) {
      return kr.target_value > 0 ? (kr.current_value / kr.target_value) * 100 : 0
    }

    const range = kr.target_value - kr.baseline_value
    if (range === 0) return 100

    const progress = ((kr.current_value - kr.baseline_value) / range) * 100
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

  if (error || !okr) {
    return (
      <Container maxWidth="xl">
        <Alert severity="error" sx={{ mt: 2 }}>
          {error || 'OKR not found'}
        </Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/okrs')}
          sx={{ mt: 2 }}
        >
          Back to OKRs
        </Button>
      </Container>
    )
  }

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/okrs')}
          sx={{ mb: 2 }}
        >
          Back to OKRs
        </Button>

        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              {okr.objective}
            </Typography>
            <Box sx={{ mb: 2 }}>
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
          {okr.description && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Description
                </Typography>
                <Typography variant="body1" paragraph>
                  {okr.description}
                </Typography>
              </CardContent>
            </Card>
          )}

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  Key Results ({keyResults.length})
                </Typography>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setEditingKeyResult(null)
                    setKrDialogOpen(true)
                  }}
                >
                  Add Key Result
                </Button>
              </Box>

              {keyResults.length === 0 ? (
                <Box textAlign="center" py={4}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    No key results yet
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Add measurable key results to track progress toward this objective
                  </Typography>
                </Box>
              ) : (
                <List>
                  {keyResults.map((kr, index) => (
                    <Box key={kr.id}>
                      {index > 0 && <Divider />}
                      <ListItem
                        sx={{ px: 0, py: 2 }}
                        secondaryAction={
                          <Box>
                            <IconButton
                              onClick={() => {
                                setEditingKeyResult(kr)
                                setKrDialogOpen(true)
                              }}
                            >
                              <EditIcon />
                            </IconButton>
                            <IconButton
                              edge="end"
                              onClick={() => handleDeleteKeyResult(kr.id)}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Box>
                        }
                      >
                        <ListItemText
                          primary={
                            <Box>
                              <Typography variant="subtitle1" gutterBottom>
                                {kr.description}
                              </Typography>
                              <Chip
                                label={kr.status.replace('_', ' ')}
                                color={krStatusColors[kr.status]}
                                size="small"
                                sx={{ mr: 1 }}
                              />
                            </Box>
                          }
                          secondary={
                            <Box sx={{ mt: 1 }}>
                              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                                <Typography variant="body2" color="text.secondary">
                                  {kr.metric_name}: {kr.current_value} / {kr.target_value} {kr.unit}
                                  {kr.baseline_value !== undefined && kr.baseline_value !== null && (
                                    <> (from {kr.baseline_value})</>
                                  )}
                                </Typography>
                                <Typography variant="body2" fontWeight="bold">
                                  {calculateKeyResultProgress(kr).toFixed(0)}%
                                </Typography>
                              </Box>
                              <LinearProgress
                                variant="determinate"
                                value={calculateKeyResultProgress(kr)}
                                color={
                                  kr.status === 'on_track' ? 'success' :
                                  kr.status === 'at_risk' ? 'warning' : 'primary'
                                }
                                sx={{ height: 6, borderRadius: 3 }}
                              />
                              {kr.due_date && (
                                <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                                  Due: {new Date(kr.due_date).toLocaleDateString()}
                                </Typography>
                              )}
                            </Box>
                          }
                        />
                      </ListItem>
                    </Box>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>

          {initiatives.length > 0 && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Related Initiatives ({initiatives.length})
                </Typography>
                <List>
                  {initiatives.map((initiative) => (
                    <ListItem
                      key={initiative.id}
                      button
                      onClick={() => navigate(`/initiatives/${initiative.id}`)}
                    >
                      <ListItemText
                        primary={initiative.name}
                        secondary={`${initiative.status} • ${initiative.progress}% complete`}
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          )}
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Overall Progress
            </Typography>
            <Box sx={{ mb: 1 }}>
              <Typography variant="h3" color="primary">
                {okr.progress}%
              </Typography>
              <LinearProgress
                variant="determinate"
                value={okr.progress}
                sx={{ mt: 1, height: 10, borderRadius: 5 }}
              />
            </Box>
          </Paper>

          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Key Results Summary
            </Typography>
            <Typography variant="body2">
              Total: {keyResults.length}
            </Typography>
            <Typography variant="body2" color="success.main">
              On Track: {keyResults.filter(kr => kr.status === 'on_track').length}
            </Typography>
            <Typography variant="body2" color="warning.main">
              At Risk: {keyResults.filter(kr => kr.status === 'at_risk').length}
            </Typography>
            <Typography variant="body2" color="error.main">
              Behind: {keyResults.filter(kr => kr.status === 'behind').length}
            </Typography>
            <Typography variant="body2" color="primary.main">
              Completed: {keyResults.filter(kr => kr.status === 'completed').length}
            </Typography>
          </Paper>

          {okr.parent_okr_id && (
            <Paper sx={{ p: 2, mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Parent OKR
              </Typography>
              <Button
                size="small"
                onClick={() => navigate(`/okrs/${okr.parent_okr_id}`)}
              >
                View Parent
              </Button>
            </Paper>
          )}

          {okr.children && okr.children.length > 0 && (
            <Paper sx={{ p: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Child OKRs ({okr.children.length})
              </Typography>
              <List dense>
                {okr.children.map((child) => (
                  <ListItem
                    key={child.id}
                    button
                    onClick={() => navigate(`/okrs/${child.id}`)}
                  >
                    <ListItemText
                      primary={child.objective}
                      secondary={`${child.progress}%`}
                    />
                  </ListItem>
                ))}
              </List>
            </Paper>
          )}
        </Grid>
      </Grid>

      <OKRFormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSuccess={() => {
          loadOKR()
          setDialogOpen(false)
        }}
        strategyId={okr.strategy_id}
        okr={okr}
      />

      <KeyResultFormDialog
        open={krDialogOpen}
        onClose={() => {
          setKrDialogOpen(false)
          setEditingKeyResult(null)
        }}
        onSuccess={() => {
          loadKeyResults()
          loadOKR()
          setKrDialogOpen(false)
          setEditingKeyResult(null)
        }}
        okrId={okr.id}
        keyResult={editingKeyResult}
      />
    </Container>
  )
}
