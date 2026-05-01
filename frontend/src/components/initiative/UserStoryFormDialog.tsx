import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  MenuItem,
  Box,
  Alert,
  Typography,
  Chip,
  IconButton,
} from '@mui/material'
import { Add as AddIcon, Close as CloseIcon } from '@mui/icons-material'
import { userStoryApi } from '@/services/initiativeApi'
import type { UserStory, UserStoryCreate, UserStoryUpdate, UserStoryStatus, UserStoryPriority } from '@/types/initiative'

interface UserStoryFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  epicId: string
  story?: UserStory | null
}

const statusOptions: UserStoryStatus[] = ['backlog', 'todo', 'in_progress', 'in_review', 'done', 'blocked']
const priorityOptions: UserStoryPriority[] = ['low', 'medium', 'high']
const storyPointOptions = [1, 2, 3, 5, 8, 13, 21]

export default function UserStoryFormDialog({
  open,
  onClose,
  onSuccess,
  epicId,
  story,
}: UserStoryFormDialogProps) {
  const [formData, setFormData] = useState({
    title: '',
    user_type: '',
    action: '',
    benefit: '',
    description: '',
    acceptance_criteria: [] as string[],
    status: 'backlog' as UserStoryStatus,
    priority: 'medium' as UserStoryPriority,
    story_points: undefined as number | undefined,
    estimated_hours: undefined as number | undefined,
    labels: '',
    technical_notes: '',
    test_notes: '',
    blocked_reason: '',
  })
  const [newCriterion, setNewCriterion] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (story) {
      setFormData({
        title: story.title,
        user_type: story.user_type || '',
        action: story.action,
        benefit: story.benefit || '',
        description: story.description || '',
        acceptance_criteria: story.acceptance_criteria || [],
        status: story.status,
        priority: story.priority,
        story_points: story.story_points,
        estimated_hours: story.estimated_hours,
        labels: story.labels?.join(', ') || '',
        technical_notes: story.technical_notes || '',
        test_notes: story.test_notes || '',
        blocked_reason: story.blocked_reason || '',
      })
    } else {
      setFormData({
        title: '',
        user_type: '',
        action: '',
        benefit: '',
        description: '',
        acceptance_criteria: [],
        status: 'backlog',
        priority: 'medium',
        story_points: undefined,
        estimated_hours: undefined,
        labels: '',
        technical_notes: '',
        test_notes: '',
        blocked_reason: '',
      })
    }
    setError(null)
    setNewCriterion('')
  }, [story, open])

  const handleChange = (field: string) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }))
  }

  const handleAddCriterion = () => {
    if (newCriterion.trim()) {
      setFormData((prev) => ({
        ...prev,
        acceptance_criteria: [...prev.acceptance_criteria, newCriterion.trim()],
      }))
      setNewCriterion('')
    }
  }

  const handleRemoveCriterion = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      acceptance_criteria: prev.acceptance_criteria.filter((_, i) => i !== index),
    }))
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const labels = formData.labels
        .split(',')
        .map((l) => l.trim())
        .filter((l) => l.length > 0)

      if (story) {
        // Update existing story
        const updateData: UserStoryUpdate = {
          title: formData.title,
          user_type: formData.user_type || undefined,
          action: formData.action,
          benefit: formData.benefit || undefined,
          description: formData.description || undefined,
          acceptance_criteria: formData.acceptance_criteria.length > 0 ? formData.acceptance_criteria : undefined,
          status: formData.status,
          priority: formData.priority,
          story_points: formData.story_points,
          estimated_hours: formData.estimated_hours,
          labels: labels.length > 0 ? labels : undefined,
          technical_notes: formData.technical_notes || undefined,
          test_notes: formData.test_notes || undefined,
          blocked_reason: formData.status === 'blocked' ? formData.blocked_reason : undefined,
        }
        await userStoryApi.updateUserStory(story.id, updateData)
      } else {
        // Create new story
        const createData: UserStoryCreate = {
          title: formData.title,
          user_type: formData.user_type || undefined,
          action: formData.action,
          benefit: formData.benefit || undefined,
          description: formData.description || undefined,
          acceptance_criteria: formData.acceptance_criteria.length > 0 ? formData.acceptance_criteria : undefined,
          status: formData.status,
          priority: formData.priority,
          story_points: formData.story_points,
          estimated_hours: formData.estimated_hours,
          labels: labels.length > 0 ? labels : undefined,
          technical_notes: formData.technical_notes || undefined,
          test_notes: formData.test_notes || undefined,
          epic_id: epicId,
        }
        await userStoryApi.createUserStory(epicId, createData)
      }

      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to save user story')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{story ? 'Edit User Story' : 'Create User Story'}</DialogTitle>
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
                required
                label="Story Title"
                value={formData.title}
                onChange={handleChange('title')}
                disabled={loading}
                helperText="Short summary of the user story"
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                User Story Format
              </Typography>
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="User Type"
                value={formData.user_type}
                onChange={handleChange('user_type')}
                disabled={loading}
                placeholder="customer"
                helperText="As a..."
              />
            </Grid>

            <Grid item xs={12} sm={8}>
              <TextField
                fullWidth
                required
                label="Action"
                value={formData.action}
                onChange={handleChange('action')}
                disabled={loading}
                placeholder="view my order history"
                helperText="I want to..."
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Benefit"
                value={formData.benefit}
                onChange={handleChange('benefit')}
                disabled={loading}
                placeholder="track my purchases and returns"
                helperText="So that..."
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Description"
                value={formData.description}
                onChange={handleChange('description')}
                disabled={loading}
                helperText="Additional details about this story"
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Acceptance Criteria
              </Typography>
              <Box display="flex" gap={1} mb={1}>
                <TextField
                  fullWidth
                  size="small"
                  value={newCriterion}
                  onChange={(e) => setNewCriterion(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddCriterion()
                    }
                  }}
                  placeholder="Add acceptance criterion"
                  disabled={loading}
                />
                <Button
                  variant="outlined"
                  onClick={handleAddCriterion}
                  disabled={loading || !newCriterion.trim()}
                  startIcon={<AddIcon />}
                >
                  Add
                </Button>
              </Box>
              {formData.acceptance_criteria.map((criterion, index) => (
                <Chip
                  key={index}
                  label={criterion}
                  onDelete={() => handleRemoveCriterion(index)}
                  sx={{ mr: 0.5, mb: 0.5 }}
                  deleteIcon={<CloseIcon />}
                />
              ))}
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                select
                label="Status"
                value={formData.status}
                onChange={handleChange('status')}
                disabled={loading}
              >
                {statusOptions.map((status) => (
                  <MenuItem key={status} value={status}>
                    {status.replace('_', ' ')}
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
                onChange={handleChange('priority')}
                disabled={loading}
              >
                {priorityOptions.map((priority) => (
                  <MenuItem key={priority} value={priority}>
                    {priority}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                select
                label="Story Points"
                value={formData.story_points || ''}
                onChange={handleChange('story_points')}
                disabled={loading}
              >
                <MenuItem value="">None</MenuItem>
                {storyPointOptions.map((points) => (
                  <MenuItem key={points} value={points}>
                    {points}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Estimated Hours"
                value={formData.estimated_hours || ''}
                onChange={handleChange('estimated_hours')}
                disabled={loading}
                inputProps={{ min: 0 }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Labels"
                value={formData.labels}
                onChange={handleChange('labels')}
                disabled={loading}
                helperText="Comma-separated (e.g., ui, api, bug-fix)"
              />
            </Grid>

            {formData.status === 'blocked' && (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Blocked Reason"
                  value={formData.blocked_reason}
                  onChange={handleChange('blocked_reason')}
                  disabled={loading}
                  helperText="Why is this story blocked?"
                />
              </Grid>
            )}

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Technical Notes"
                value={formData.technical_notes}
                onChange={handleChange('technical_notes')}
                disabled={loading}
                helperText="Implementation details or technical constraints"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Test Notes"
                value={formData.test_notes}
                onChange={handleChange('test_notes')}
                disabled={loading}
                helperText="Testing approach or scenarios"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Saving...' : story ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
