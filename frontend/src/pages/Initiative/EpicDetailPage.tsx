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
} from '@mui/material'
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
} from '@mui/icons-material'
import { epicApi, userStoryApi } from '@/services/initiativeApi'
import type { Epic, UserStory, EpicStatus } from '@/types/initiative'
import UserStoryList from '@/components/initiative/UserStoryList'
import UserStoryFormDialog from '@/components/initiative/UserStoryFormDialog'
import EpicFormDialog from '@/components/initiative/EpicFormDialog'

const statusColors: Record<EpicStatus, 'default' | 'info' | 'warning' | 'success' | 'error'> = {
  backlog: 'default',
  planned: 'info',
  in_progress: 'warning',
  done: 'success',
  cancelled: 'error',
}

export default function EpicDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [epic, setEpic] = useState<Epic | null>(null)
  const [stories, setStories] = useState<UserStory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [storyDialogOpen, setStoryDialogOpen] = useState(false)
  const [epicDialogOpen, setEpicDialogOpen] = useState(false)
  const [editingStory, setEditingStory] = useState<UserStory | null>(null)

  useEffect(() => {
    if (id) {
      loadEpic()
      loadStories()
    }
  }, [id])

  const loadEpic = async () => {
    if (!id) return

    try {
      setLoading(true)
      setError(null)
      const data = await epicApi.getEpic(id)
      setEpic(data)
    } catch (err: any) {
      setError(err.message || 'Failed to load epic')
    } finally {
      setLoading(false)
    }
  }

  const loadStories = async () => {
    if (!id) return

    try {
      const response = await userStoryApi.listUserStories({ epic_id: id })
      setStories(response.user_stories)
    } catch (err: any) {
      console.error('Failed to load user stories:', err)
    }
  }

  const handleDelete = async () => {
    if (!epic) return

    if (window.confirm(`Delete epic "${epic.name}"?`)) {
      try {
        await epicApi.deleteEpic(epic.id)
        navigate(`/initiatives/${epic.initiative_id}`)
      } catch (err: any) {
        setError(err.message || 'Failed to delete epic')
      }
    }
  }

  const handleEditStory = (story: UserStory) => {
    setEditingStory(story)
    setStoryDialogOpen(true)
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

  if (error || !epic) {
    return (
      <Container maxWidth="xl">
        <Alert severity="error" sx={{ mt: 2 }}>
          {error || 'Epic not found'}
        </Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          sx={{ mt: 2 }}
        >
          Go Back
        </Button>
      </Container>
    )
  }

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(`/initiatives/${epic.initiative_id}`)}
          sx={{ mb: 2 }}
        >
          Back to Initiative
        </Button>

        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              {epic.name}
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Chip
                label={epic.status}
                color={statusColors[epic.status]}
                size="small"
                sx={{ mr: 1 }}
              />
              <Chip
                label={`Priority: ${epic.priority}`}
                size="small"
                variant="outlined"
              />
            </Box>
          </Box>
          <Box>
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => setEpicDialogOpen(true)}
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
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Description
              </Typography>
              <Typography variant="body1" paragraph>
                {epic.description}
              </Typography>

              {epic.acceptance_criteria && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    Acceptance Criteria
                  </Typography>
                  <Typography variant="body1" paragraph style={{ whiteSpace: 'pre-line' }}>
                    {epic.acceptance_criteria}
                  </Typography>
                </>
              )}

              {epic.technical_notes && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="h6" gutterBottom>
                    Technical Notes
                  </Typography>
                  <Typography variant="body1" paragraph style={{ whiteSpace: 'pre-line' }}>
                    {epic.technical_notes}
                  </Typography>
                </>
              )}

              {epic.labels && epic.labels.length > 0 && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle2" gutterBottom>
                    Labels
                  </Typography>
                  <Box>
                    {epic.labels.map((label, index) => (
                      <Chip key={index} label={label} size="small" sx={{ mr: 0.5 }} />
                    ))}
                  </Box>
                </>
              )}
            </CardContent>
          </Card>

          <Box sx={{ mb: 2 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="h5">User Stories ({stories.length})</Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => {
                  setEditingStory(null)
                  setStoryDialogOpen(true)
                }}
              >
                New Story
              </Button>
            </Box>
            <UserStoryList
              epicId={epic.id}
              stories={stories}
              onStoriesChange={loadStories}
              onEditStory={handleEditStory}
            />
          </Box>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Progress
            </Typography>
            <Box sx={{ mb: 1 }}>
              <Typography variant="h4">{epic.progress}%</Typography>
              <LinearProgress variant="determinate" value={epic.progress} sx={{ mt: 1 }} />
            </Box>
          </Paper>

          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Story Points
            </Typography>
            <Typography variant="body2">
              Completed: {epic.story_points_completed}
            </Typography>
            <Typography variant="body2">
              Total: {epic.story_points_total}
            </Typography>
            <LinearProgress
              variant="determinate"
              value={epic.story_points_total > 0 ? (epic.story_points_completed / epic.story_points_total) * 100 : 0}
              sx={{ mt: 1 }}
            />
          </Paper>

          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Timeline
            </Typography>
            {epic.start_date && (
              <Typography variant="body2">
                Start: {new Date(epic.start_date).toLocaleDateString()}
              </Typography>
            )}
            {epic.target_date && (
              <Typography variant="body2">
                Target: {new Date(epic.target_date).toLocaleDateString()}
              </Typography>
            )}
            {epic.actual_completion_date && (
              <Typography variant="body2">
                Completed: {new Date(epic.actual_completion_date).toLocaleDateString()}
              </Typography>
            )}
          </Paper>

          <Paper sx={{ p: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Story Status
            </Typography>
            <Typography variant="body2">
              Backlog: {stories.filter(s => s.status === 'backlog').length}
            </Typography>
            <Typography variant="body2">
              To Do: {stories.filter(s => s.status === 'todo').length}
            </Typography>
            <Typography variant="body2">
              In Progress: {stories.filter(s => s.status === 'in_progress').length}
            </Typography>
            <Typography variant="body2">
              In Review: {stories.filter(s => s.status === 'in_review').length}
            </Typography>
            <Typography variant="body2">
              Done: {stories.filter(s => s.status === 'done').length}
            </Typography>
            <Typography variant="body2" color="error">
              Blocked: {stories.filter(s => s.status === 'blocked').length}
            </Typography>
          </Paper>
        </Grid>
      </Grid>

      <UserStoryFormDialog
        open={storyDialogOpen}
        onClose={() => {
          setStoryDialogOpen(false)
          setEditingStory(null)
        }}
        onSuccess={() => {
          loadStories()
          loadEpic()
          setStoryDialogOpen(false)
          setEditingStory(null)
        }}
        epicId={epic.id}
        story={editingStory}
      />

      <EpicFormDialog
        open={epicDialogOpen}
        onClose={() => setEpicDialogOpen(false)}
        onSuccess={() => {
          loadEpic()
          setEpicDialogOpen(false)
        }}
        initiativeId={epic.initiative_id}
        epic={epic}
      />
    </Container>
  )
}
