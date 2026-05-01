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
  Tabs,
  Tab,
} from '@mui/material'
import {
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Search as SearchIcon,
  People as PeopleIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { userResearchApi, feedbackApi } from '@/services/userResearchApi'
import type { UserResearch, ResearchStatus, ResearchType, Feedback, FeedbackStatus } from '@/types/userResearch'
import { useAuthStore } from '@/store/auth/authStore'
import UserResearchFormDialog from '@/components/userResearch/UserResearchFormDialog'
import FeedbackFormDialog from '@/components/userResearch/FeedbackFormDialog'

const researchStatusColors: Record<ResearchStatus, 'default' | 'primary' | 'success' | 'error'> = {
  planned: 'default',
  in_progress: 'primary',
  completed: 'success',
  cancelled: 'error',
}

const feedbackStatusColors: Record<FeedbackStatus, 'default' | 'primary' | 'warning' | 'success' | 'info' | 'error'> = {
  new: 'error',
  reviewing: 'warning',
  planned: 'default',
  in_progress: 'primary',
  implemented: 'success',
  wont_fix: 'info',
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

export default function UserResearchesPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [tabValue, setTabValue] = useState(0)
  const [researches, setResearches] = useState<UserResearch[]>([])
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [researchAnchorEl, setResearchAnchorEl] = useState<null | HTMLElement>(null)
  const [feedbackAnchorEl, setFeedbackAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedResearch, setSelectedResearch] = useState<UserResearch | null>(null)
  const [selectedFeedback, setSelectedFeedback] = useState<Feedback | null>(null)

  const [researchDialogOpen, setResearchDialogOpen] = useState(false)
  const [feedbackDialogOpen, setFeedbackDialogOpen] = useState(false)
  const [editingResearch, setEditingResearch] = useState<UserResearch | null>(null)
  const [editingFeedback, setEditingFeedback] = useState<Feedback | null>(null)

  const [filterResearchStatus, setFilterResearchStatus] = useState<string>('all')
  const [filterResearchType, setFilterResearchType] = useState<string>('all')
  const [filterFeedbackStatus, setFilterFeedbackStatus] = useState<string>('all')

  useEffect(() => {
    if (organizationId) {
      if (tabValue === 0) {
        loadResearches()
      } else {
        loadFeedbacks()
      }
    }
  }, [organizationId, tabValue, filterResearchStatus, filterResearchType, filterFeedbackStatus])

  const loadResearches = async () => {
    try {
      setLoading(true)
      setError(null)

      const params: any = {
        organization_id: organizationId,
      }

      if (filterResearchStatus !== 'all') {
        params.status = filterResearchStatus
      }

      if (filterResearchType !== 'all') {
        params.type = filterResearchType
      }

      const response = await userResearchApi.listResearches(params)
      setResearches(response.researches)
    } catch (err: any) {
      setError(err.message || 'Failed to load user researches')
    } finally {
      setLoading(false)
    }
  }

  const loadFeedbacks = async () => {
    try {
      setLoading(true)
      setError(null)

      const params: any = {
        organization_id: organizationId,
      }

      if (filterFeedbackStatus !== 'all') {
        params.status = filterFeedbackStatus
      }

      const response = await feedbackApi.listFeedbacks(params)
      setFeedbacks(response.feedbacks)
    } catch (err: any) {
      setError(err.message || 'Failed to load feedbacks')
    } finally {
      setLoading(false)
    }
  }

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue)
  }

  // Research handlers
  const handleResearchMenuOpen = (event: React.MouseEvent<HTMLElement>, research: UserResearch) => {
    event.stopPropagation()
    setResearchAnchorEl(event.currentTarget)
    setSelectedResearch(research)
  }

  const handleResearchMenuClose = () => {
    setResearchAnchorEl(null)
    setSelectedResearch(null)
  }

  const handleResearchView = () => {
    if (selectedResearch) {
      navigate(`/user-researches/${selectedResearch.id}`)
    }
    handleResearchMenuClose()
  }

  const handleResearchEdit = () => {
    if (selectedResearch) {
      setEditingResearch(selectedResearch)
      setResearchDialogOpen(true)
    }
    handleResearchMenuClose()
  }

  const handleResearchDelete = async () => {
    if (selectedResearch && window.confirm(`Delete research "${selectedResearch.title}"?`)) {
      try {
        await userResearchApi.deleteResearch(selectedResearch.id)
        await loadResearches()
      } catch (err: any) {
        setError(err.message || 'Failed to delete research')
      }
    }
    handleResearchMenuClose()
  }

  // Feedback handlers
  const handleFeedbackMenuOpen = (event: React.MouseEvent<HTMLElement>, feedback: Feedback) => {
    event.stopPropagation()
    setFeedbackAnchorEl(event.currentTarget)
    setSelectedFeedback(feedback)
  }

  const handleFeedbackMenuClose = () => {
    setFeedbackAnchorEl(null)
    setSelectedFeedback(null)
  }

  const handleFeedbackEdit = () => {
    if (selectedFeedback) {
      setEditingFeedback(selectedFeedback)
      setFeedbackDialogOpen(true)
    }
    handleFeedbackMenuClose()
  }

  const handleFeedbackDelete = async () => {
    if (selectedFeedback && window.confirm(`Delete feedback "${selectedFeedback.title}"?`)) {
      try {
        await feedbackApi.deleteFeedback(selectedFeedback.id)
        await loadFeedbacks()
      } catch (err: any) {
        setError(err.message || 'Failed to delete feedback')
      }
    }
    handleFeedbackMenuClose()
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
            User Research & Feedback
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              if (tabValue === 0) {
                setEditingResearch(null)
                setResearchDialogOpen(true)
              } else {
                setEditingFeedback(null)
                setFeedbackDialogOpen(true)
              }
            }}
          >
            {tabValue === 0 ? 'New Research' : 'New Feedback'}
          </Button>
        </Box>
        <Typography variant="body1" color="text.secondary">
          Gather user insights and feedback to drive product decisions.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label={`User Researches (${researches.length})`} />
          <Tab label={`Feedbacks (${feedbacks.length})`} />
        </Tabs>
      </Box>

      <TabPanel value={tabValue} index={0}>
        <Box sx={{ mb: 3 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Type</InputLabel>
                <Select
                  value={filterResearchType}
                  label="Type"
                  onChange={(e) => setFilterResearchType(e.target.value)}
                >
                  <MenuItem value="all">All Types</MenuItem>
                  <MenuItem value="user_interview">User Interview</MenuItem>
                  <MenuItem value="usability_test">Usability Test</MenuItem>
                  <MenuItem value="survey">Survey</MenuItem>
                  <MenuItem value="field_study">Field Study</MenuItem>
                  <MenuItem value="analytics_review">Analytics Review</MenuItem>
                  <MenuItem value="competitive_analysis">Competitive Analysis</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={filterResearchStatus}
                  label="Status"
                  onChange={(e) => setFilterResearchStatus(e.target.value)}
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

        {researches.length === 0 ? (
          <Card>
            <CardContent>
              <Box textAlign="center" py={4}>
                <SearchIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No user researches yet
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={2}>
                  Start gathering user insights by creating your first research
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setEditingResearch(null)
                    setResearchDialogOpen(true)
                  }}
                >
                  Create Research
                </Button>
              </Box>
            </CardContent>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {researches.map((research) => (
              <Grid item xs={12} md={6} lg={4} key={research.id}>
                <Card
                  sx={{
                    height: '100%',
                    '&:hover': { boxShadow: 3, cursor: 'pointer' },
                    transition: 'box-shadow 0.2s',
                  }}
                  onClick={() => navigate(`/user-researches/${research.id}`)}
                >
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Box display="flex" alignItems="center" gap={1} flexGrow={1}>
                        <SearchIcon color="primary" />
                        <Typography variant="h6" component="h2">
                          {research.title}
                        </Typography>
                      </Box>
                      <IconButton size="small" onClick={(e) => handleResearchMenuOpen(e, research)}>
                        <MoreVertIcon />
                      </IconButton>
                    </Box>

                    {research.description && (
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {research.description}
                      </Typography>
                    )}

                    <Box mb={2} display="flex" gap={0.5} flexWrap="wrap">
                      <Chip
                        label={research.type.replace('_', ' ')}
                        size="small"
                        variant="outlined"
                      />
                      <Chip
                        label={research.status.replace('_', ' ')}
                        color={researchStatusColors[research.status]}
                        size="small"
                      />
                    </Box>

                    {research.researcher && (
                      <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>
                        Researcher: {research.researcher}
                      </Typography>
                    )}

                    {research.participants_count !== undefined && (
                      <Box display="flex" alignItems="center" gap={0.5} mb={0.5}>
                        <PeopleIcon fontSize="small" sx={{ fontSize: '0.875rem' }} />
                        <Typography variant="caption" color="text.secondary">
                          {research.participants_count} participant{research.participants_count !== 1 ? 's' : ''}
                        </Typography>
                      </Box>
                    )}

                    {research.start_date && (
                      <Box display="flex" alignItems="center" gap={0.5}>
                        <CalendarIcon fontSize="small" sx={{ fontSize: '0.875rem' }} />
                        <Typography variant="caption" color="text.secondary">
                          {new Date(research.start_date).toLocaleDateString()}
                        </Typography>
                      </Box>
                    )}

                    {research.insights && research.insights.length > 0 && (
                      <Box mt={2} pt={2} borderTop={1} borderColor="divider">
                        <Typography variant="caption" color="primary">
                          {research.insights.length} insight{research.insights.length !== 1 ? 's' : ''} discovered
                        </Typography>
                      </Box>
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
                <InputLabel>Status</InputLabel>
                <Select
                  value={filterFeedbackStatus}
                  label="Status"
                  onChange={(e) => setFilterFeedbackStatus(e.target.value)}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="new">New</MenuItem>
                  <MenuItem value="reviewing">Reviewing</MenuItem>
                  <MenuItem value="planned">Planned</MenuItem>
                  <MenuItem value="in_progress">In Progress</MenuItem>
                  <MenuItem value="implemented">Implemented</MenuItem>
                  <MenuItem value="wont_fix">Won't Fix</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>

        {feedbacks.length === 0 ? (
          <Card>
            <CardContent>
              <Box textAlign="center" py={4}>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No feedback yet
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={2}>
                  Start collecting user feedback
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setEditingFeedback(null)
                    setFeedbackDialogOpen(true)
                  }}
                >
                  Add Feedback
                </Button>
              </Box>
            </CardContent>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {feedbacks.map((feedback) => (
              <Grid item xs={12} md={6} key={feedback.id}>
                <Card sx={{ '&:hover': { boxShadow: 2 } }}>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Typography variant="h6" flexGrow={1}>
                        {feedback.title}
                      </Typography>
                      <IconButton size="small" onClick={(e) => handleFeedbackMenuOpen(e, feedback)}>
                        <MoreVertIcon />
                      </IconButton>
                    </Box>

                    <Typography variant="body2" color="text.secondary" paragraph>
                      {feedback.description}
                    </Typography>

                    <Box display="flex" gap={0.5} flexWrap="wrap" mb={1}>
                      <Chip
                        label={feedback.status.replace('_', ' ')}
                        color={feedbackStatusColors[feedback.status]}
                        size="small"
                      />
                      <Chip
                        label={feedback.sentiment}
                        size="small"
                        variant="outlined"
                        color={
                          feedback.sentiment === 'positive' ? 'success' :
                          feedback.sentiment === 'negative' ? 'error' : 'default'
                        }
                      />
                      <Chip
                        label={feedback.source.replace('_', ' ')}
                        size="small"
                        variant="outlined"
                      />
                    </Box>

                    {feedback.tags && feedback.tags.length > 0 && (
                      <Box display="flex" gap={0.5} flexWrap="wrap">
                        {feedback.tags.map((tag, idx) => (
                          <Chip
                            key={idx}
                            label={tag}
                            size="small"
                            variant="outlined"
                            sx={{ height: 20, fontSize: '0.7rem' }}
                          />
                        ))}
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </TabPanel>

      {/* Research Menu */}
      <Menu anchorEl={researchAnchorEl} open={Boolean(researchAnchorEl)} onClose={handleResearchMenuClose}>
        <MenuItem onClick={handleResearchView}>
          <ViewIcon fontSize="small" sx={{ mr: 1 }} />
          View
        </MenuItem>
        <MenuItem onClick={handleResearchEdit}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={handleResearchDelete}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* Feedback Menu */}
      <Menu anchorEl={feedbackAnchorEl} open={Boolean(feedbackAnchorEl)} onClose={handleFeedbackMenuClose}>
        <MenuItem onClick={handleFeedbackEdit}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={handleFeedbackDelete}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* Dialogs */}
      <UserResearchFormDialog
        open={researchDialogOpen}
        onClose={() => {
          setResearchDialogOpen(false)
          setEditingResearch(null)
        }}
        onSuccess={() => {
          loadResearches()
          setResearchDialogOpen(false)
          setEditingResearch(null)
        }}
        research={editingResearch}
      />

      <FeedbackFormDialog
        open={feedbackDialogOpen}
        onClose={() => {
          setFeedbackDialogOpen(false)
          setEditingFeedback(null)
        }}
        onSuccess={() => {
          loadFeedbacks()
          setFeedbackDialogOpen(false)
          setEditingFeedback(null)
        }}
        feedback={editingFeedback}
      />
    </Container>
  )
}
