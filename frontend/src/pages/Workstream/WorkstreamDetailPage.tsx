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
  LinearProgress,
  Tabs,
  Tab,
} from '@mui/material'
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Stream as StreamIcon,
  Person as PersonIcon,
  CalendarToday as CalendarIcon,
  Assignment as StoryIcon,
} from '@mui/icons-material'
import { workstreamApi, userStoryApi } from '@/services/workstreamApi'
import type { Workstream, UserStory, WorkstreamStatus, WorkstreamPriority, StoryStatus, StoryPriority } from '@/types/workstream'
import WorkstreamFormDialog from '@/components/workstream/WorkstreamFormDialog'
import UserStoryFormDialog from '@/components/workstream/UserStoryFormDialog'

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

const storyStatusColors: Record<StoryStatus, 'default' | 'primary' | 'info' | 'success' | 'error'> = {
  backlog: 'default',
  todo: 'info',
  in_progress: 'primary',
  in_review: 'warning',
  done: 'success',
  blocked: 'error',
}

const storyPriorityColors: Record<StoryPriority, 'default' | 'info' | 'warning' | 'error'> = {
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
    <div hidden={value !== index} {...other}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  )
}

export default function WorkstreamDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [workstream, setWorkstream] = useState<Workstream | null>(null)
  const [stories, setStories] = useState<UserStory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [tabValue, setTabValue] = useState(0)
  const [storyAnchorEl, setStoryAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedStory, setSelectedStory] = useState<UserStory | null>(null)

  const [workstreamDialogOpen, setWorkstreamDialogOpen] = useState(false)
  const [storyDialogOpen, setStoryDialogOpen] = useState(false)
  const [editingStory, setEditingStory] = useState<UserStory | null>(null)

  useEffect(() => {
    if (id) {
      loadWorkstream()
      loadStories()
    }
  }, [id])

  const loadWorkstream = async () => {
    if (!id) return
    try {
      setLoading(true)
      setError(null)
      const data = await workstreamApi.getWorkstream(id)
      setWorkstream(data)
    } catch (err: any) {
      setError(err.message || 'Failed to load workstream')
    } finally {
      setLoading(false)
    }
  }

  const loadStories = async () => {
    if (!id) return
    try {
      const response = await userStoryApi.listStories({ workstream_id: id })
      setStories(response.stories)
    } catch (err: any) {
      console.error('Failed to load stories:', err)
    }
  }

  const handleDeleteWorkstream = async () => {
    if (!workstream || !window.confirm(`Delete workstream "${workstream.name}"?`)) return
    try {
      await workstreamApi.deleteWorkstream(workstream.id)
      navigate('/workstreams')
    } catch (err: any) {
      setError(err.message || 'Failed to delete workstream')
    }
  }

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue)
  }

  const handleStoryMenuOpen = (event: React.MouseEvent<HTMLElement>, story: UserStory) => {
    event.stopPropagation()
    setStoryAnchorEl(event.currentTarget)
    setSelectedStory(story)
  }

  const handleStoryMenuClose = () => {
    setStoryAnchorEl(null)
    setSelectedStory(null)
  }

  const handleStoryEdit = () => {
    if (selectedStory) {
      setEditingStory(selectedStory)
      setStoryDialogOpen(true)
    }
    handleStoryMenuClose()
  }

  const handleStoryDelete = async () => {
    if (selectedStory && window.confirm(`Delete user story "${selectedStory.title}"?`)) {
      try {
        await userStoryApi.deleteStory(selectedStory.id)
        await loadStories()
        await loadWorkstream()
      } catch (err: any) {
        setError(err.message || 'Failed to delete story')
      }
    }
    handleStoryMenuClose()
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

  if (!workstream) {
    return (
      <Container maxWidth="xl">
        <Alert severity="error">Workstream not found</Alert>
      </Container>
    )
  }

  const storiesByStatus = {
    backlog: stories.filter((s) => s.status === 'backlog'),
    todo: stories.filter((s) => s.status === 'todo'),
    in_progress: stories.filter((s) => s.status === 'in_progress'),
    in_review: stories.filter((s) => s.status === 'in_review'),
    done: stories.filter((s) => s.status === 'done'),
    blocked: stories.filter((s) => s.status === 'blocked'),
  }

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Box display="flex" alignItems="center" gap={2} mb={2}>
          <IconButton onClick={() => navigate('/workstreams')}>
            <ArrowBackIcon />
          </IconButton>
          <Box flexGrow={1}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <StreamIcon color="primary" />
              <Typography variant="h4" component="h1">
                {workstream.name}
              </Typography>
            </Box>
            <Box display="flex" gap={1} flexWrap="wrap">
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
          </Box>
          <Button
            variant="outlined"
            startIcon={<EditIcon />}
            onClick={() => setWorkstreamDialogOpen(true)}
          >
            Edit
          </Button>
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={handleDeleteWorkstream}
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
        {/* Workstream Details */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Workstream Details
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {workstream.description && (
                <Box mb={3}>
                  <Typography variant="body1" color="text.secondary">
                    {workstream.description}
                  </Typography>
                </Box>
              )}

              <Grid container spacing={2}>
                {workstream.owner && (
                  <Grid item xs={12} sm={6}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <PersonIcon fontSize="small" color="action" />
                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Owner
                        </Typography>
                        <Typography variant="body2">
                          {workstream.owner}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}

                {workstream.start_date && (
                  <Grid item xs={12} sm={6}>
                    <Box display="flex" alignItems="center" gap={1}>
                      <CalendarIcon fontSize="small" color="action" />
                      <Box>
                        <Typography variant="caption" color="text.secondary" display="block">
                          Timeline
                        </Typography>
                        <Typography variant="body2">
                          {new Date(workstream.start_date).toLocaleDateString()}
                          {workstream.end_date && ` - ${new Date(workstream.end_date).toLocaleDateString()}`}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                )}
              </Grid>

              {workstream.objectives && workstream.objectives.length > 0 && (
                <Box mt={3}>
                  <Typography variant="subtitle2" gutterBottom>
                    Objectives
                  </Typography>
                  <List dense>
                    {workstream.objectives.map((objective, index) => (
                      <ListItem key={index} sx={{ pl: 0 }}>
                        <ListItemText primary={`• ${objective}`} />
                      </ListItem>
                    ))}
                  </List>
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
                Progress
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <Box mb={3}>
                <Box display="flex" justifyContent="space-between" mb={1}>
                  <Typography variant="body2" color="text.secondary">
                    Overall Progress
                  </Typography>
                  <Typography variant="h6" color="primary">
                    {workstream.progress}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={workstream.progress}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>

              <Box mb={2}>
                <Typography variant="caption" color="text.secondary" display="block">
                  Total User Stories
                </Typography>
                <Typography variant="h4" color="primary">
                  {stories.length}
                </Typography>
              </Box>

              {(workstream.total_story_points !== undefined || workstream.completed_story_points !== undefined) && (
                <Box mb={2}>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Story Points
                  </Typography>
                  <Typography variant="h6">
                    {workstream.completed_story_points || 0} / {workstream.total_story_points || 0}
                  </Typography>
                </Box>
              )}

              <Box>
                <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                  Stories by Status
                </Typography>
                {Object.entries(storiesByStatus).map(([status, statusStories]) => {
                  if (statusStories.length === 0) return null
                  return (
                    <Box key={status} display="flex" justifyContent="space-between" mb={0.5}>
                      <Chip
                        label={status.replace('_', ' ')}
                        size="small"
                        color={storyStatusColors[status as StoryStatus]}
                        sx={{ textTransform: 'capitalize', minWidth: 100 }}
                      />
                      <Typography variant="body2">{statusStories.length}</Typography>
                    </Box>
                  )
                })}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* User Stories Section */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  User Stories ({stories.length})
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setEditingStory(null)
                    setStoryDialogOpen(true)
                  }}
                >
                  Add Story
                </Button>
              </Box>

              <Tabs value={tabValue} onChange={handleTabChange} sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tab label={`All (${stories.length})`} />
                <Tab label={`Backlog (${storiesByStatus.backlog.length})`} />
                <Tab label={`To Do (${storiesByStatus.todo.length})`} />
                <Tab label={`In Progress (${storiesByStatus.in_progress.length})`} />
                <Tab label={`In Review (${storiesByStatus.in_review.length})`} />
                <Tab label={`Done (${storiesByStatus.done.length})`} />
                <Tab label={`Blocked (${storiesByStatus.blocked.length})`} />
              </Tabs>

              <TabPanel value={tabValue} index={0}>
                {renderStoryList(stories)}
              </TabPanel>
              <TabPanel value={tabValue} index={1}>
                {renderStoryList(storiesByStatus.backlog)}
              </TabPanel>
              <TabPanel value={tabValue} index={2}>
                {renderStoryList(storiesByStatus.todo)}
              </TabPanel>
              <TabPanel value={tabValue} index={3}>
                {renderStoryList(storiesByStatus.in_progress)}
              </TabPanel>
              <TabPanel value={tabValue} index={4}>
                {renderStoryList(storiesByStatus.in_review)}
              </TabPanel>
              <TabPanel value={tabValue} index={5}>
                {renderStoryList(storiesByStatus.done)}
              </TabPanel>
              <TabPanel value={tabValue} index={6}>
                {renderStoryList(storiesByStatus.blocked)}
              </TabPanel>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Story Menu */}
      <Menu
        anchorEl={storyAnchorEl}
        open={Boolean(storyAnchorEl)}
        onClose={handleStoryMenuClose}
      >
        <MenuItem onClick={handleStoryEdit}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={handleStoryDelete}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* Dialogs */}
      <WorkstreamFormDialog
        open={workstreamDialogOpen}
        onClose={() => setWorkstreamDialogOpen(false)}
        onSuccess={() => {
          loadWorkstream()
          setWorkstreamDialogOpen(false)
        }}
        workstream={workstream}
      />

      <UserStoryFormDialog
        open={storyDialogOpen}
        onClose={() => {
          setStoryDialogOpen(false)
          setEditingStory(null)
        }}
        onSuccess={() => {
          loadStories()
          loadWorkstream()
          setStoryDialogOpen(false)
          setEditingStory(null)
        }}
        workstreamId={workstream.id}
        story={editingStory}
      />
    </Container>
  )

  function renderStoryList(storyList: UserStory[]) {
    if (storyList.length === 0) {
      return (
        <Box textAlign="center" py={4}>
          <StoryIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 1 }} />
          <Typography variant="body2" color="text.secondary">
            No user stories in this category
          </Typography>
        </Box>
      )
    }

    return (
      <List>
        {storyList.map((story) => (
          <ListItem
            key={story.id}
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
                onClick={(e) => handleStoryMenuOpen(e, story)}
              >
                <MoreVertIcon />
              </IconButton>
            }
          >
            <ListItemText
              primary={
                <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                  <Typography variant="subtitle1">
                    {story.title}
                  </Typography>
                  <Chip
                    label={story.status.replace('_', ' ')}
                    size="small"
                    color={storyStatusColors[story.status]}
                  />
                  <Chip
                    label={story.priority}
                    size="small"
                    color={storyPriorityColors[story.priority]}
                    variant="outlined"
                  />
                  {story.story_points !== undefined && (
                    <Chip
                      label={`${story.story_points} pts`}
                      size="small"
                      variant="outlined"
                    />
                  )}
                </Box>
              }
              secondary={
                <>
                  {story.description && (
                    <Typography variant="body2" color="text.secondary" paragraph sx={{ mt: 1 }}>
                      {story.description}
                    </Typography>
                  )}

                  {story.assignee && (
                    <Typography variant="caption" color="text.secondary" display="block">
                      Assignee: {story.assignee}
                    </Typography>
                  )}

                  {story.tags && story.tags.length > 0 && (
                    <Box display="flex" gap={0.5} flexWrap="wrap" mt={1}>
                      {story.tags.map((tag, idx) => (
                        <Chip
                          key={idx}
                          label={tag}
                          size="small"
                          variant="outlined"
                          sx={{ height: 18, fontSize: '0.65rem' }}
                        />
                      ))}
                    </Box>
                  )}
                </>
              }
            />
          </ListItem>
        ))}
      </List>
    )
  }
}
