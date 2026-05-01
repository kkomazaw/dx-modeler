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
  IconButton,
  Menu,
  MenuItem,
  Alert,
  CircularProgress,
  Paper,
  Divider,
  List,
  ListItem,
  ListItemText,
} from '@mui/material'
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Search as SearchIcon,
  People as PeopleIcon,
  CalendarToday as CalendarIcon,
  Person as PersonIcon,
  LightbulbOutlined as InsightIcon,
} from '@mui/icons-material'
import { userResearchApi, insightApi } from '@/services/userResearchApi'
import type { UserResearch, Insight, ResearchStatus, InsightPriority } from '@/types/userResearch'
import UserResearchFormDialog from '@/components/userResearch/UserResearchFormDialog'
import InsightFormDialog from '@/components/userResearch/InsightFormDialog'

const researchStatusColors: Record<ResearchStatus, 'default' | 'primary' | 'success' | 'error'> = {
  planned: 'default',
  in_progress: 'primary',
  completed: 'success',
  cancelled: 'error',
}

const insightPriorityColors: Record<InsightPriority, 'default' | 'info' | 'warning' | 'error'> = {
  low: 'default',
  medium: 'info',
  high: 'warning',
  critical: 'error',
}

export default function UserResearchDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [research, setResearch] = useState<UserResearch | null>(null)
  const [insights, setInsights] = useState<Insight[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [insightAnchorEl, setInsightAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedInsight, setSelectedInsight] = useState<Insight | null>(null)

  const [researchDialogOpen, setResearchDialogOpen] = useState(false)
  const [insightDialogOpen, setInsightDialogOpen] = useState(false)
  const [editingInsight, setEditingInsight] = useState<Insight | null>(null)

  useEffect(() => {
    if (id) {
      loadResearch()
      loadInsights()
    }
  }, [id])

  const loadResearch = async () => {
    if (!id) return
    try {
      setLoading(true)
      setError(null)
      const data = await userResearchApi.getResearch(id)
      setResearch(data)
    } catch (err: any) {
      setError(err.message || 'Failed to load research')
    } finally {
      setLoading(false)
    }
  }

  const loadInsights = async () => {
    if (!id) return
    try {
      const response = await insightApi.listInsights({ research_id: id })
      setInsights(response.insights)
    } catch (err: any) {
      console.error('Failed to load insights:', err)
    }
  }

  const handleDeleteResearch = async () => {
    if (!research || !window.confirm(`Delete research "${research.title}"?`)) return
    try {
      await userResearchApi.deleteResearch(research.id)
      navigate('/user-researches')
    } catch (err: any) {
      setError(err.message || 'Failed to delete research')
    }
  }

  const handleInsightMenuOpen = (event: React.MouseEvent<HTMLElement>, insight: Insight) => {
    event.stopPropagation()
    setInsightAnchorEl(event.currentTarget)
    setSelectedInsight(insight)
  }

  const handleInsightMenuClose = () => {
    setInsightAnchorEl(null)
    setSelectedInsight(null)
  }

  const handleInsightEdit = () => {
    if (selectedInsight) {
      setEditingInsight(selectedInsight)
      setInsightDialogOpen(true)
    }
    handleInsightMenuClose()
  }

  const handleInsightDelete = async () => {
    if (selectedInsight && window.confirm(`Delete insight "${selectedInsight.title}"?`)) {
      try {
        await insightApi.deleteInsight(selectedInsight.id)
        await loadInsights()
        await loadResearch()
      } catch (err: any) {
        setError(err.message || 'Failed to delete insight')
      }
    }
    handleInsightMenuClose()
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

  if (!research) {
    return (
      <Container maxWidth="xl">
        <Alert severity="error">Research not found</Alert>
      </Container>
    )
  }

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Box display="flex" alignItems="center" gap={2} mb={2}>
          <IconButton onClick={() => navigate('/user-researches')}>
            <ArrowBackIcon />
          </IconButton>
          <Box flexGrow={1}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <SearchIcon color="primary" />
              <Typography variant="h4" component="h1">
                {research.title}
              </Typography>
            </Box>
            <Box display="flex" gap={1} flexWrap="wrap">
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
          </Box>
          <Button
            variant="outlined"
            startIcon={<EditIcon />}
            onClick={() => setResearchDialogOpen(true)}
          >
            Edit
          </Button>
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={handleDeleteResearch}
          >
            Delete
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Research Details */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Research Details
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {research.description && (
                <Box mb={3}>
                  <Typography variant="body1" color="text.secondary">
                    {research.description}
                  </Typography>
                </Box>
              )}

              <Grid container spacing={2}>
                {research.researcher && (
                  <Grid item xs={12} sm={6}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <PersonIcon fontSize="small" color="action" />
                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Researcher
                        </Typography>
                        <Typography variant="body2">
                          {research.researcher}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}

                {research.participants_count !== undefined && (
                  <Grid item xs={12} sm={6}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <PeopleIcon fontSize="small" color="action" />
                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Participants
                        </Typography>
                        <Typography variant="body2">
                          {research.participants_count} participant{research.participants_count !== 1 ? 's' : ''}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}

                {research.start_date && (
                  <Grid item xs={12} sm={6}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <CalendarIcon fontSize="small" color="action" />
                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Start Date
                        </Typography>
                        <Typography variant="body2">
                          {new Date(research.start_date).toLocaleDateString()}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}

                {research.end_date && (
                  <Grid item xs={12} sm={6}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <CalendarIcon fontSize="small" color="action" />
                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">
                          End Date
                        </Typography>
                        <Typography variant="body2">
                          {new Date(research.end_date).toLocaleDateString()}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}
              </Grid>

              {research.summary && (
                <Box mt={3}>
                  <Typography variant="subtitle2" gutterBottom>
                    Summary
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.default' }}>
                    <Typography variant="body2" whiteSpace="pre-wrap">
                      {research.summary}
                    </Typography>
                  </Paper>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Stats Sidebar */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Research Stats
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <Box mb={2}>
                <Typography variant="caption" color="text.secondary" display="block">
                  Total Insights
                </Typography>
                <Typography variant="h4" color="primary">
                  {insights.length}
                </Typography>
              </Box>

              {insights.length > 0 && (
                <>
                  <Box mb={2}>
                    <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                      Insights by Priority
                    </Typography>
                    {['critical', 'high', 'medium', 'low'].map((priority) => {
                      const count = insights.filter((i) => i.priority === priority).length
                      if (count === 0) return null
                      return (
                        <Box key={priority} display="flex" justifyContent="space-between" mb={0.5}>
                          <Chip
                            label={priority}
                            size="small"
                            color={insightPriorityColors[priority as InsightPriority]}
                            sx={{ textTransform: 'capitalize' }}
                          />
                          <Typography variant="body2">{count}</Typography>
                        </Box>
                      )
                    })}
                  </Box>
                </>
              )}

              <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  Created
                </Typography>
                <Typography variant="body2">
                  {new Date(research.created_at).toLocaleDateString()}
                </Typography>
              </Box>

              <Box mt={1}>
                <Typography variant="caption" color="text.secondary" display="block">
                  Last Updated
                </Typography>
                <Typography variant="body2">
                  {new Date(research.updated_at).toLocaleDateString()}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Insights Section */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  Insights ({insights.length})
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setEditingInsight(null)
                    setInsightDialogOpen(true)
                  }}
                >
                  Add Insight
                </Button>
              </Box>

              {insights.length === 0 ? (
                <Box textAlign="center" py={4}>
                  <InsightIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No insights yet
                  </Typography>
                  <Typography variant="body2" color="text.secondary" mb={2}>
                    Start capturing insights from your research
                  </Typography>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => {
                      setEditingInsight(null)
                      setInsightDialogOpen(true)
                    }}
                  >
                    Add First Insight
                  </Button>
                </Box>
              ) : (
                <List>
                  {insights.map((insight) => (
                    <ListItem
                      key={insight.id}
                      sx={{
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 1,
                        mb: 1,
                        '&:hover': { bgcolor: 'action.hover' },
                      }}
                      secondaryAction={
                        <IconButton
                          size="small"
                          onClick={(e) => handleInsightMenuOpen(e, insight)}
                        >
                          <MoreVertIcon />
                        </IconButton>
                      }
                    >
                      <ListItemText
                        primary={
                          <Box display="flex" alignItems="center" gap={1}>
                            <Typography variant="subtitle1">
                              {insight.title}
                            </Typography>
                            <Chip
                              label={insight.priority}
                              size="small"
                              color={insightPriorityColors[insight.priority]}
                            />
                          </Box>
                        }
                        secondary={
                          <>
                            <Typography variant="body2" color="text.secondary" paragraph sx={{ mt: 1 }}>
                              {insight.description}
                            </Typography>

                            {insight.tags && insight.tags.length > 0 && (
                              <Box display="flex" gap={0.5} flexWrap="wrap" mt={1}>
                                {insight.tags.map((tag, idx) => (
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

                            {insight.related_features && insight.related_features.length > 0 && (
                              <Box mt={1}>
                                <Typography variant="caption" color="text.secondary">
                                  Related Features: {insight.related_features.join(', ')}
                                </Typography>
                              </Box>
                            )}
                          </>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Insight Menu */}
      <Menu
        anchorEl={insightAnchorEl}
        open={Boolean(insightAnchorEl)}
        onClose={handleInsightMenuClose}
      >
        <MenuItem onClick={handleInsightEdit}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={handleInsightDelete}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* Dialogs */}
      <UserResearchFormDialog
        open={researchDialogOpen}
        onClose={() => setResearchDialogOpen(false)}
        onSuccess={() => {
          loadResearch()
          setResearchDialogOpen(false)
        }}
        research={research}
      />

      <InsightFormDialog
        open={insightDialogOpen}
        onClose={() => {
          setInsightDialogOpen(false)
          setEditingInsight(null)
        }}
        onSuccess={() => {
          loadInsights()
          loadResearch()
          setInsightDialogOpen(false)
          setEditingInsight(null)
        }}
        researchId={research.id}
        insight={editingInsight}
      />
    </Container>
  )
}
