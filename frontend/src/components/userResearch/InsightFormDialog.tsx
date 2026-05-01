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
import { insightApi } from '@/services/userResearchApi'
import type { Insight, InsightCreate, InsightUpdate, InsightPriority } from '@/types/userResearch'

interface InsightFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  researchId: string
  insight?: Insight | null
}

const insightPriorities: { value: InsightPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
]

export default function InsightFormDialog({
  open,
  onClose,
  onSuccess,
  researchId,
  insight,
}: InsightFormDialogProps) {
  const [formData, setFormData] = useState<InsightCreate>({
    title: '',
    description: '',
    priority: 'medium',
    tags: [],
    related_features: [],
  })

  const [tags, setTags] = useState<string[]>([])
  const [newTag, setNewTag] = useState('')

  const [relatedFeatures, setRelatedFeatures] = useState<string[]>([])
  const [newFeature, setNewFeature] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (insight) {
      setFormData({
        title: insight.title,
        description: insight.description,
        priority: insight.priority,
        tags: insight.tags || [],
        related_features: insight.related_features || [],
      })
      setTags(insight.tags || [])
      setRelatedFeatures(insight.related_features || [])
    } else {
      setFormData({
        title: '',
        description: '',
        priority: 'medium',
        tags: [],
        related_features: [],
      })
      setTags([])
      setRelatedFeatures([])
    }
    setNewTag('')
    setNewFeature('')
    setError(null)
  }, [insight, open])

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

  const handleAddFeature = () => {
    if (newFeature.trim() && !relatedFeatures.includes(newFeature.trim())) {
      const updatedFeatures = [...relatedFeatures, newFeature.trim()]
      setRelatedFeatures(updatedFeatures)
      setFormData((prev) => ({ ...prev, related_features: updatedFeatures }))
      setNewFeature('')
    }
  }

  const handleRemoveFeature = (featureToRemove: string) => {
    const updatedFeatures = relatedFeatures.filter((feature) => feature !== featureToRemove)
    setRelatedFeatures(updatedFeatures)
    setFormData((prev) => ({ ...prev, related_features: updatedFeatures }))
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
        priority: formData.priority,
        tags: tags.length > 0 ? tags : undefined,
        related_features: relatedFeatures.length > 0 ? relatedFeatures : undefined,
      }

      if (insight) {
        await insightApi.updateInsight(insight.id, payload as InsightUpdate)
      } else {
        await insightApi.createInsight(researchId, payload as InsightCreate)
      }

      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Failed to save insight')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{insight ? 'Edit Insight' : 'New Insight'}</DialogTitle>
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
              placeholder="Brief summary of the insight"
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
              placeholder="Detailed explanation of the insight and its implications"
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              select
              label="Priority"
              value={formData.priority}
              onChange={(e) => handleChange('priority', e.target.value)}
              required
            >
              {insightPriorities.map((priority) => (
                <MenuItem key={priority.value} value={priority.value}>
                  {priority.label}
                </MenuItem>
              ))}
            </TextField>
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

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Add Related Feature"
              value={newFeature}
              onChange={(e) => setNewFeature(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddFeature()
                }
              }}
              placeholder="Features or areas this insight relates to"
              InputProps={{
                endAdornment: (
                  <IconButton onClick={handleAddFeature} size="small" disabled={!newFeature.trim()}>
                    <AddIcon />
                  </IconButton>
                ),
              }}
            />
            {relatedFeatures.length > 0 && (
              <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                {relatedFeatures.map((feature, index) => (
                  <Chip
                    key={index}
                    label={feature}
                    onDelete={() => handleRemoveFeature(feature)}
                    deleteIcon={<CloseIcon />}
                    size="small"
                    color="primary"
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
          {loading ? 'Saving...' : insight ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
