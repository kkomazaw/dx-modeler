import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  MenuItem,
  Grid,
  Alert,
  Chip,
  Box,
  IconButton,
} from '@mui/material'
import { Add as AddIcon, Close as CloseIcon } from '@mui/icons-material'
import { userStoryApi } from '@/services/workstreamApi'
import type { UserStory, UserStoryCreate, UserStoryUpdate, StoryStatus, StoryPriority } from '@/types/workstream'

interface UserStoryFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  workstreamId: string
  story?: UserStory | null
}

const storyStatuses: { value: StoryStatus; label: string }[] = [
  { value: 'backlog', label: 'Backlog' },
  { value: 'todo', label: 'To Do' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'in_review', label: 'In Review' },
  { value: 'done', label: 'Done' },
  { value: 'blocked', label: 'Blocked' },
]

const storyPriorities: { value: StoryPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
]

export default function UserStoryFormDialog({
  open,
  onClose,
  onSuccess,
  workstreamId,
  story,
}: UserStoryFormDialogProps) {
  const [formData, setFormData] = useState<UserStoryCreate>({
    title: '',
    description: '',
    status: 'backlog',
    priority: 'medium',
    story_points: undefined,
    assignee: '',
    tags: [],
    acceptance_criteria: [],
    dependencies: [],
  })

  const [tags, setTags] = useState<string[]>([])
  const [newTag, setNewTag] = useState('')

  const [acceptanceCriteria, setAcceptanceCriteria] = useState<string[]>([])
  const [newCriterion, setNewCriterion] = useState('')

  const [dependencies, setDependencies] = useState<string[]>([])
  const [newDependency, setNewDependency] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (story) {
      setFormData({
        title: story.title,
        description: story.description || '',
        status: story.status,
        priority: story.priority,
        story_points: story.story_points,
        assignee: story.assignee || '',
        tags: story.tags || [],
        acceptance_criteria: story.acceptance_criteria || [],
        dependencies: story.dependencies || [],
      })
      setTags(story.tags || [])
      setAcceptanceCriteria(story.acceptance_criteria || [])
      setDependencies(story.dependencies || [])
    } else {
      setFormData({
        title: '',
        description: '',
        status: 'backlog',
        priority: 'medium',
        story_points: undefined,
        assignee: '',
        tags: [],
        acceptance_criteria: [],
        dependencies: [],
      })
      setTags([])
      setAcceptanceCriteria([])
      setDependencies([])
    }
    setNewTag('')
    setNewCriterion('')
    setNewDependency('')
    setError(null)
  }, [story, open])

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      const updatedTags = [...tags, newTag.trim()]
      setTags(updatedTags)
      setFormData((prev) => ({ ...prev, tags: updatedTags }))
      setNewTag('')
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    const updatedTags = tags.filter((tag) => tag !== tagToRemove)
    setTags(updatedTags)
    setFormData((prev) => ({ ...prev, tags: updatedTags }))
  }

  const handleAddCriterion = () => {
    if (newCriterion.trim() && !acceptanceCriteria.includes(newCriterion.trim())) {
      const updatedCriteria = [...acceptanceCriteria, newCriterion.trim()]
      setAcceptanceCriteria(updatedCriteria)
      setFormData((prev) => ({ ...prev, acceptance_criteria: updatedCriteria }))
      setNewCriterion('')
    }
  }

  const handleRemoveCriterion = (criterionToRemove: string) => {
    const updatedCriteria = acceptanceCriteria.filter((criterion) => criterion !== criterionToRemove)
    setAcceptanceCriteria(updatedCriteria)
    setFormData((prev) => ({ ...prev, acceptance_criteria: updatedCriteria }))
  }

  const handleAddDependency = () => {
    if (newDependency.trim() && !dependencies.includes(newDependency.trim())) {
      const updatedDependencies = [...dependencies, newDependency.trim()]
      setDependencies(updatedDependencies)
      setFormData((prev) => ({ ...prev, dependencies: updatedDependencies }))
      setNewDependency('')
    }
  }

  const handleRemoveDependency = (dependencyToRemove: string) => {
    const updatedDependencies = dependencies.filter((dep) => dep !== dependencyToRemove)
    setDependencies(updatedDependencies)
    setFormData((prev) => ({ ...prev, dependencies: updatedDependencies }))
  }

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      setError('Title is required')
      return
    }

    try {
      setLoading(true)
      setError(null)

      const payload: any = {
        title: formData.title.trim(),
        description: formData.description?.trim() || undefined,
        status: formData.status,
        priority: formData.priority,
        story_points: formData.story_points,
        assignee: formData.assignee?.trim() || undefined,
        tags: tags.length > 0 ? tags : undefined,
        acceptance_criteria: acceptanceCriteria.length > 0 ? acceptanceCriteria : undefined,
        dependencies: dependencies.length > 0 ? dependencies : undefined,
      }

      if (story) {
        await userStoryApi.updateStory(story.id, payload as UserStoryUpdate)
      } else {
        await userStoryApi.createStory(workstreamId, payload as UserStoryCreate)
      }

      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Failed to save user story')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{story ? 'Edit User Story' : 'New User Story'}</DialogTitle>
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={2} sx={{ mt: 0.5 }}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Title"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              required
              placeholder="As a [user], I want to [action] so that [benefit]"
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              multiline
              rows={3}
              placeholder="Detailed description of the user story"
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              label="Status"
              value={formData.status}
              onChange={(e) => handleChange('status', e.target.value)}
              required
            >
              {storyStatuses.map((status) => (
                <MenuItem key={status.value} value={status.value}>
                  {status.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              label="Priority"
              value={formData.priority}
              onChange={(e) => handleChange('priority', e.target.value)}
              required
            >
              {storyPriorities.map((priority) => (
                <MenuItem key={priority.value} value={priority.value}>
                  {priority.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              label="Story Points"
              type="number"
              value={formData.story_points ?? ''}
              onChange={(e) => handleChange('story_points', e.target.value ? parseInt(e.target.value) : undefined)}
              inputProps={{ min: 0 }}
              placeholder="Effort estimate"
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Assignee"
              value={formData.assignee}
              onChange={(e) => handleChange('assignee', e.target.value)}
              placeholder="Who is working on this story"
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Add Tag"
              value={newTag}
              onChange={(e) => setNewTag(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddTag()
                }
              }}
              placeholder="Add tags for categorization"
              InputProps={{
                endAdornment: (
                  <IconButton onClick={handleAddTag} size="small" disabled={!newTag.trim()}>
                    <AddIcon />
                  </IconButton>
                ),
              }}
            />
            {tags.length > 0 && (
              <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                {tags.map((tag, index) => (
                  <Chip
                    key={index}
                    label={tag}
                    onDelete={() => handleRemoveTag(tag)}
                    deleteIcon={<CloseIcon />}
                    size="small"
                  />
                ))}
              </Box>
            )}
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Add Acceptance Criterion"
              value={newCriterion}
              onChange={(e) => setNewCriterion(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddCriterion()
                }
              }}
              placeholder="Criteria that must be met for story completion"
              InputProps={{
                endAdornment: (
                  <IconButton onClick={handleAddCriterion} size="small" disabled={!newCriterion.trim()}>
                    <AddIcon />
                  </IconButton>
                ),
              }}
            />
            {acceptanceCriteria.length > 0 && (
              <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                {acceptanceCriteria.map((criterion, index) => (
                  <Chip
                    key={index}
                    label={criterion}
                    onDelete={() => handleRemoveCriterion(criterion)}
                    deleteIcon={<CloseIcon />}
                    size="small"
                    color="success"
                    variant="outlined"
                  />
                ))}
              </Box>
            )}
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Add Dependency"
              value={newDependency}
              onChange={(e) => setNewDependency(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddDependency()
                }
              }}
              placeholder="Other stories or tasks this depends on"
              InputProps={{
                endAdornment: (
                  <IconButton onClick={handleAddDependency} size="small" disabled={!newDependency.trim()}>
                    <AddIcon />
                  </IconButton>
                ),
              }}
            />
            {dependencies.length > 0 && (
              <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                {dependencies.map((dependency, index) => (
                  <Chip
                    key={index}
                    label={dependency}
                    onDelete={() => handleRemoveDependency(dependency)}
                    deleteIcon={<CloseIcon />}
                    size="small"
                    color="warning"
                    variant="outlined"
                  />
                ))}
              </Box>
            )}
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}>
          {loading ? 'Saving...' : story ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
