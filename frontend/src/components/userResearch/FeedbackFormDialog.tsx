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
import { feedbackApi } from '@/services/userResearchApi'
import type { Feedback, FeedbackCreate, FeedbackUpdate, FeedbackSource, FeedbackSentiment, FeedbackStatus } from '@/types/userResearch'
import { useAuthStore } from '@/store/auth/authStore'

interface FeedbackFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  feedback?: Feedback | null
}

const feedbackSources: { value: FeedbackSource; label: string }[] = [
  { value: 'support_ticket', label: 'Support Ticket' },
  { value: 'user_survey', label: 'User Survey' },
  { value: 'app_review', label: 'App Review' },
  { value: 'social_media', label: 'Social Media' },
  { value: 'sales_call', label: 'Sales Call' },
  { value: 'direct_feedback', label: 'Direct Feedback' },
]

const feedbackSentiments: { value: FeedbackSentiment; label: string }[] = [
  { value: 'positive', label: 'Positive' },
  { value: 'neutral', label: 'Neutral' },
  { value: 'negative', label: 'Negative' },
]

const feedbackStatuses: { value: FeedbackStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'reviewing', label: 'Reviewing' },
  { value: 'planned', label: 'Planned' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'implemented', label: 'Implemented' },
  { value: 'wont_fix', label: "Won't Fix" },
]

export default function FeedbackFormDialog({
  open,
  onClose,
  onSuccess,
  feedback,
}: FeedbackFormDialogProps) {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [formData, setFormData] = useState<FeedbackCreate>({
    title: '',
    description: '',
    source: 'direct_feedback',
    sentiment: 'neutral',
    status: 'new',
    user_email: '',
    user_segment: '',
    tags: [],
    related_initiative_id: '',
  })

  const [tags, setTags] = useState<string[]>([])
  const [newTag, setNewTag] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (feedback) {
      setFormData({
        title: feedback.title,
        description: feedback.description,
        source: feedback.source,
        sentiment: feedback.sentiment,
        status: feedback.status,
        user_email: feedback.user_email || '',
        user_segment: feedback.user_segment || '',
        tags: feedback.tags || [],
        related_initiative_id: feedback.related_initiative_id || '',
      })
      setTags(feedback.tags || [])
    } else {
      setFormData({
        title: '',
        description: '',
        source: 'direct_feedback',
        sentiment: 'neutral',
        status: 'new',
        user_email: '',
        user_segment: '',
        tags: [],
        related_initiative_id: '',
      })
      setTags([])
    }
    setNewTag('')
    setError(null)
  }, [feedback, open])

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

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      setError('Title is required')
      return
    }

    if (!formData.description.trim()) {
      setError('Description is required')
      return
    }

    try {
      setLoading(true)
      setError(null)

      const payload: any = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        source: formData.source,
        sentiment: formData.sentiment,
        status: formData.status,
        user_email: formData.user_email?.trim() || undefined,
        user_segment: formData.user_segment?.trim() || undefined,
        tags: tags.length > 0 ? tags : undefined,
        related_initiative_id: formData.related_initiative_id?.trim() || undefined,
      }

      if (feedback) {
        await feedbackApi.updateFeedback(feedback.id, payload as FeedbackUpdate)
      } else {
        await feedbackApi.createFeedback(payload as FeedbackCreate)
      }

      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Failed to save feedback')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{feedback ? 'Edit Feedback' : 'New Feedback'}</DialogTitle>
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
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              multiline
              rows={4}
              required
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              label="Source"
              value={formData.source}
              onChange={(e) => handleChange('source', e.target.value)}
              required
            >
              {feedbackSources.map((source) => (
                <MenuItem key={source.value} value={source.value}>
                  {source.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              label="Sentiment"
              value={formData.sentiment}
              onChange={(e) => handleChange('sentiment', e.target.value)}
              required
            >
              {feedbackSentiments.map((sentiment) => (
                <MenuItem key={sentiment.value} value={sentiment.value}>
                  {sentiment.label}
                </MenuItem>
              ))}
            </TextField>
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
              {feedbackStatuses.map((status) => (
                <MenuItem key={status.value} value={status.value}>
                  {status.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="User Email"
              value={formData.user_email}
              onChange={(e) => handleChange('user_email', e.target.value)}
              type="email"
              placeholder="user@example.com"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="User Segment"
              value={formData.user_segment}
              onChange={(e) => handleChange('user_segment', e.target.value)}
              placeholder="e.g., Enterprise, SMB, Free tier"
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Related Initiative ID"
              value={formData.related_initiative_id}
              onChange={(e) => handleChange('related_initiative_id', e.target.value)}
              placeholder="Optional: Link to an initiative"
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
              placeholder="Type a tag and press Enter or click Add"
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
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}>
          {loading ? 'Saving...' : feedback ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
