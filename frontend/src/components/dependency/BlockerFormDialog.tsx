import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Alert,
  Chip,
  Typography,
} from '@mui/material'
import { blockerApi } from '@/services/dependencyApi'
import type {
  Blocker,
  BlockerCreate,
  BlockerUpdate,
  EntityType,
  BlockerSeverity,
  BlockerStatus,
} from '@/types/dependency'
import { useAuthStore } from '@/store/auth/authStore'

interface BlockerFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  blocker?: Blocker | null
}

const entityTypes: EntityType[] = [
  'initiative',
  'epic',
  'workstream',
  'user_story',
  'system',
  'decision',
]

const blockerSeverities: BlockerSeverity[] = [
  'low',
  'medium',
  'high',
  'critical',
]

const blockerStatuses: BlockerStatus[] = [
  'open',
  'in_progress',
  'resolved',
  'workaround',
  'cancelled',
]

export default function BlockerFormDialog({
  open,
  onClose,
  onSuccess,
  blocker,
}: BlockerFormDialogProps) {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [formData, setFormData] = useState<Partial<BlockerCreate & BlockerUpdate>>({
    entity_type: 'initiative',
    entity_id: '',
    title: '',
    description: '',
    severity: 'medium',
    status: 'open',
    blocked_by: '',
    owner: '',
    identified_date: new Date().toISOString().split('T')[0],
    resolved_date: '',
    workaround: '',
    resolution: '',
    tags: [],
  })

  const [tags, setTags] = useState<string[]>([])
  const [newTag, setNewTag] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (blocker) {
      setFormData({
        entity_type: blocker.entity_type,
        entity_id: blocker.entity_id,
        title: blocker.title,
        description: blocker.description,
        severity: blocker.severity,
        status: blocker.status,
        blocked_by: blocker.blocked_by || '',
        owner: blocker.owner || '',
        identified_date: blocker.identified_date.split('T')[0],
        resolved_date: blocker.resolved_date ? blocker.resolved_date.split('T')[0] : '',
        workaround: blocker.workaround || '',
        resolution: blocker.resolution || '',
        tags: blocker.tags || [],
      })
      setTags(blocker.tags || [])
    } else {
      setFormData({
        entity_type: 'initiative',
        entity_id: '',
        title: '',
        description: '',
        severity: 'medium',
        status: 'open',
        blocked_by: '',
        owner: '',
        identified_date: new Date().toISOString().split('T')[0],
        resolved_date: '',
        workaround: '',
        resolution: '',
        tags: [],
      })
      setTags([])
    }
    setNewTag('')
    setError(null)
  }, [blocker, open])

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
    try {
      setLoading(true)
      setError(null)

      if (!formData.title?.trim()) {
        throw new Error('Title is required')
      }

      if (!formData.description?.trim()) {
        throw new Error('Description is required')
      }

      if (!formData.entity_type || !formData.entity_id) {
        throw new Error('Entity type and ID are required')
      }

      if (blocker) {
        // Update existing blocker
        const updateData: BlockerUpdate = {}
        if (formData.title) updateData.title = formData.title
        if (formData.description) updateData.description = formData.description
        if (formData.severity) updateData.severity = formData.severity as BlockerSeverity
        if (formData.status) updateData.status = formData.status as BlockerStatus
        if (formData.blocked_by !== undefined) updateData.blocked_by = formData.blocked_by
        if (formData.owner !== undefined) updateData.owner = formData.owner
        if (formData.identified_date) updateData.identified_date = formData.identified_date
        if (formData.resolved_date) updateData.resolved_date = formData.resolved_date
        if (formData.workaround !== undefined) updateData.workaround = formData.workaround
        if (formData.resolution !== undefined) updateData.resolution = formData.resolution
        if (formData.tags) updateData.tags = formData.tags

        await blockerApi.updateBlocker(blocker.id, updateData)
      } else {
        // Create new blocker
        const createData: BlockerCreate = {
          entity_type: formData.entity_type as EntityType,
          entity_id: formData.entity_id,
          title: formData.title,
          description: formData.description,
          severity: formData.severity as BlockerSeverity,
          status: formData.status as BlockerStatus,
          blocked_by: formData.blocked_by,
          owner: formData.owner,
          identified_date: formData.identified_date,
          workaround: formData.workaround,
          tags: formData.tags,
        }

        await blockerApi.createBlocker(createData)
      }

      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Failed to save blocker')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {blocker ? 'Edit Blocker' : 'Create Blocker'}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}

          {/* Entity Type */}
          <FormControl fullWidth>
            <InputLabel>Entity Type</InputLabel>
            <Select
              value={formData.entity_type}
              label="Entity Type"
              onChange={(e) => handleChange('entity_type', e.target.value)}
              disabled={!!blocker}
            >
              {entityTypes.map((type) => (
                <MenuItem key={type} value={type}>
                  {type.replace('_', ' ').toUpperCase()}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            label="Entity ID"
            value={formData.entity_id}
            onChange={(e) => handleChange('entity_id', e.target.value)}
            fullWidth
            required
            disabled={!!blocker}
            helperText="The ID of the entity being blocked"
          />

          {/* Title */}
          <TextField
            label="Title"
            value={formData.title}
            onChange={(e) => handleChange('title', e.target.value)}
            fullWidth
            required
          />

          {/* Description */}
          <TextField
            label="Description"
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            multiline
            rows={4}
            fullWidth
            required
            helperText="Describe the blocker in detail"
          />

          {/* Severity */}
          <FormControl fullWidth>
            <InputLabel>Severity</InputLabel>
            <Select
              value={formData.severity}
              label="Severity"
              onChange={(e) => handleChange('severity', e.target.value)}
            >
              {blockerSeverities.map((severity) => (
                <MenuItem key={severity} value={severity}>
                  {severity.toUpperCase()}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Status */}
          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>
            <Select
              value={formData.status}
              label="Status"
              onChange={(e) => handleChange('status', e.target.value)}
            >
              {blockerStatuses.map((status) => (
                <MenuItem key={status} value={status}>
                  {status.replace('_', ' ').toUpperCase()}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Blocked By */}
          <TextField
            label="Blocked By"
            value={formData.blocked_by}
            onChange={(e) => handleChange('blocked_by', e.target.value)}
            fullWidth
            helperText="What or who is causing this blocker?"
          />

          {/* Owner */}
          <TextField
            label="Owner"
            value={formData.owner}
            onChange={(e) => handleChange('owner', e.target.value)}
            fullWidth
            helperText="Who is responsible for resolving this blocker?"
          />

          {/* Identified Date */}
          <TextField
            label="Identified Date"
            type="date"
            value={formData.identified_date}
            onChange={(e) => handleChange('identified_date', e.target.value)}
            fullWidth
            InputLabelProps={{ shrink: true }}
          />

          {/* Resolved Date - only show when editing */}
          {blocker && (
            <TextField
              label="Resolved Date"
              type="date"
              value={formData.resolved_date}
              onChange={(e) => handleChange('resolved_date', e.target.value)}
              fullWidth
              InputLabelProps={{ shrink: true }}
            />
          )}

          {/* Workaround */}
          <TextField
            label="Workaround"
            value={formData.workaround}
            onChange={(e) => handleChange('workaround', e.target.value)}
            multiline
            rows={3}
            fullWidth
            helperText="Is there a temporary workaround available?"
          />

          {/* Resolution - only show when editing */}
          {blocker && (
            <TextField
              label="Resolution"
              value={formData.resolution}
              onChange={(e) => handleChange('resolution', e.target.value)}
              multiline
              rows={3}
              fullWidth
              helperText="How was this blocker resolved?"
            />
          )}

          {/* Tags */}
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Tags
            </Typography>
            <Box display="flex" gap={1} mb={1}>
              <TextField
                size="small"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddTag()
                  }
                }}
                placeholder="Add tag"
                fullWidth
              />
              <Button variant="outlined" onClick={handleAddTag}>
                Add
              </Button>
            </Box>
            <Box display="flex" gap={0.5} flexWrap="wrap">
              {tags.map((tag) => (
                <Chip
                  key={tag}
                  label={tag}
                  onDelete={() => handleRemoveTag(tag)}
                  size="small"
                />
              ))}
            </Box>
          </Box>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}>
          {loading ? 'Saving...' : blocker ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
