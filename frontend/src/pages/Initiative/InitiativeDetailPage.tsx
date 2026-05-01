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
  Tabs,
  Tab,
} from '@mui/material'
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
} from '@mui/icons-material'
import { initiativeApi, epicApi } from '@/services/initiativeApi'
import type { Initiative, Epic, InitiativeStatus, InitiativePriority } from '@/types/initiative'
import EpicList from '@/components/initiative/EpicList'
import EpicFormDialog from '@/components/initiative/EpicFormDialog'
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

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  )
}

export default function InitiativeDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [initiative, setInitiative] = useState<Initiative | null>(null)
  const [epics, setEpics] = useState<Epic[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tabValue, setTabValue] = useState(0)
  const [epicDialogOpen, setEpicDialogOpen] = useState(false)
  const [editingEpic, setEditingEpic] = useState<Epic | null>(null)
  const [initiativeDialogOpen, setInitiativeDialogOpen] = useState(false)

  useEffect(() => {
    if (id) {
      loadInitiative()
      loadEpics()
    }
  }, [id])

  const loadInitiative = async () => {
    if (!id) return

    try {
      setLoading(true)
      setError(null)
      const data = await initiativeApi.getInitiative(id)
      setInitiative(data)
    } catch (err: any) {
      setError(err.message || 'Failed to load initiative')
    } finally {
      setLoading(false)
    }
  }

  const loadEpics = async () => {
    if (!id) return

    try {
      const response = await epicApi.listEpics({ initiative_id: id })
      setEpics(response.epics)
    } catch (err: any) {
      console.error('Failed to load epics:', err)
    }
  }

  const handleDelete = async () => {
    if (!initiative) return

    if (window.confirm(`Delete initiative "${initiative.name}"?`)) {
      try {
        await initiativeApi.deleteInitiative(initiative.id)
        navigate('/initiatives')
      } catch (err: any) {
        setError(err.message || 'Failed to delete initiative')
      }
    }
  }

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue)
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

  if (error || !initiative) {
    return (
      <Container maxWidth="xl">
        <Alert severity="error" sx={{ mt: 2 }}>
          {error || 'Initiative not found'}
        </Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/initiatives')}
          sx={{ mt: 2 }}
        >
          Back to Initiatives
        </Button>
      </Container>
    )
  }

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/initiatives')}
          sx={{ mb: 2 }}
        >
          Back to Initiatives
        </Button>

        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              {initiative.name}
            </Typography>
            <Box sx={{ mb: 2 }}>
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
          </Box>
          <Box>
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => setInitiativeDialogOpen(true)}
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

      <Tabs value={tabValue} onChange={handleTabChange} sx={{ mb: 2 }}>
        <Tab label="Overview" />
        <Tab label={`Epics (${epics.length})`} />
        <Tab label="Progress & Metrics" />
      </Tabs>

      <TabPanel value={tabValue} index={0}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Description
                </Typography>
                <Typography variant="body1" paragraph>
                  {initiative.description}
                </Typography>

                <Divider sx={{ my: 2 }} />

                <Typography variant="h6" gutterBottom>
                  Business Value
                </Typography>
                <Typography variant="body1" paragraph>
                  {initiative.business_value}
                </Typography>

                {initiative.success_criteria && initiative.success_criteria.length > 0 && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="h6" gutterBottom>
                      Success Criteria
                    </Typography>
                    <List dense>
                      {initiative.success_criteria.map((criterion, index) => (
                        <ListItem key={index}>
                          <ListItemText primary={`• ${criterion}`} />
                        </ListItem>
                      ))}
                    </List>
                  </>
                )}

                {initiative.risks && initiative.risks.length > 0 && (
                  <>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="h6" gutterBottom>
                      Risks
                    </Typography>
                    <List dense>
                      {initiative.risks.map((risk, index) => (
                        <ListItem key={index}>
                          <ListItemText primary={`• ${risk}`} />
                        </ListItem>
                      ))}
                    </List>
                  </>
                )}
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 2, mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Progress
              </Typography>
              <Box sx={{ mb: 1 }}>
                <Typography variant="h4">{initiative.progress}%</Typography>
                <LinearProgress variant="determinate" value={initiative.progress} sx={{ mt: 1 }} />
              </Box>
            </Paper>

            {initiative.budget_allocated && (
              <Paper sx={{ p: 2, mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Budget
                </Typography>
                <Typography variant="body2">
                  Allocated: ${initiative.budget_allocated.toLocaleString()}
                </Typography>
                <Typography variant="body2">
                  Spent: ${(initiative.budget_spent || 0).toLocaleString()}
                </Typography>
                <Typography variant="body2" color={
                  (initiative.budget_spent || 0) > initiative.budget_allocated ? 'error' : 'success.main'
                }>
                  Remaining: ${(initiative.budget_allocated - (initiative.budget_spent || 0)).toLocaleString()}
                </Typography>
              </Paper>
            )}

            <Paper sx={{ p: 2, mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Timeline
              </Typography>
              {initiative.start_date && (
                <Typography variant="body2">
                  Start: {new Date(initiative.start_date).toLocaleDateString()}
                </Typography>
              )}
              {initiative.target_date && (
                <Typography variant="body2">
                  Target: {new Date(initiative.target_date).toLocaleDateString()}
                </Typography>
              )}
              {initiative.actual_completion_date && (
                <Typography variant="body2">
                  Completed: {new Date(initiative.actual_completion_date).toLocaleDateString()}
                </Typography>
              )}
            </Paper>

            {initiative.estimated_effort_weeks && (
              <Paper sx={{ p: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Effort
                </Typography>
                <Typography variant="body2">
                  Estimated: {initiative.estimated_effort_weeks} weeks
                </Typography>
                {initiative.actual_effort_weeks && (
                  <Typography variant="body2">
                    Actual: {initiative.actual_effort_weeks} weeks
                  </Typography>
                )}
              </Paper>
            )}
          </Grid>
        </Grid>
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <Box sx={{ mb: 2 }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              setEditingEpic(null)
              setEpicDialogOpen(true)
            }}
          >
            New Epic
          </Button>
        </Box>
        <EpicList
          initiativeId={initiative.id}
          epics={epics}
          onEpicsChange={loadEpics}
          onEditEpic={(epic) => {
            setEditingEpic(epic)
            setEpicDialogOpen(true)
          }}
        />
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Overall Progress
                </Typography>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="h3">{initiative.progress}%</Typography>
                  <LinearProgress
                    variant="determinate"
                    value={initiative.progress}
                    sx={{ mt: 2, height: 10, borderRadius: 5 }}
                  />
                </Box>
                <Typography variant="body2" color="text.secondary">
                  {epics.filter(e => e.status === 'done').length} of {epics.length} epics completed
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Epic Status Distribution
                </Typography>
                {/* TODO: Add chart visualization */}
                <List dense>
                  <ListItem>
                    <ListItemText
                      primary="Backlog"
                      secondary={epics.filter(e => e.status === 'backlog').length}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="In Progress"
                      secondary={epics.filter(e => e.status === 'in_progress').length}
                    />
                  </ListItem>
                  <ListItem>
                    <ListItemText
                      primary="Done"
                      secondary={epics.filter(e => e.status === 'done').length}
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </TabPanel>

      <EpicFormDialog
        open={epicDialogOpen}
        onClose={() => setEpicDialogOpen(false)}
        onSuccess={() => {
          loadEpics()
          setEpicDialogOpen(false)
        }}
        initiativeId={initiative.id}
        epic={editingEpic}
      />

      <InitiativeFormDialog
        open={initiativeDialogOpen}
        onClose={() => setInitiativeDialogOpen(false)}
        onSuccess={() => {
          loadInitiative()
          setInitiativeDialogOpen(false)
        }}
        initiative={initiative}
      />
    </Container>
  )
}
