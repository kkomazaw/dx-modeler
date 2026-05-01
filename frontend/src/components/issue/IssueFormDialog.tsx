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
import { issueApi } from '@/services/issueApi'
import type { Issue, IssueCreate, IssueUpdate, IssueType, IssueSeverity, IssueStatus } from '@/types/issue'
import { useAuthStore } from '@/store/auth/authStore'

interface IssueFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  issue?: Issue | null
}

const issueTypes: { value: IssueType; label: string }[] = [
  { value: 'bug', label: 'Bug' },
  { value: 'technical_debt', label: 'Technical Debt' },
  { value: 'blocker', label: 'Blocker' },
  { value: 'dependency', label: 'Dependency' },
  { value: 'process_issue', label: 'Process Issue' },
  { value: 'resource_constraint', label: 'Resource Constraint' },
  { value: 'scope_change', label: 'Scope Change' },
  { value: 'other', label: 'Other' },
]

const issueSeverities: { value: IssueSeverity; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
]

const issueStatuses: { value: IssueStatus; label: string }[] = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
  { value: 'wont_fix', label: "Won't Fix" },
]

export default function IssueFormDialog({
  open,
  onClose,
  onSuccess,
  issue,
}: IssueFormDialogProps) {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [formData, setFormData] = useState<IssueCreate & { resolved_date?: string; impact?: string; root_cause?: string; resolution?: string }>({
    title: '',
    description: '',
    type: 'bug',
    severity: 'medium',
    status: 'open',
    reporter: '',
    assignee: '',
    reported_date: new Date().toISOString().split('T')[0],
    impact: '',
    root_cause: '',
    resolution: '',
    tags: [],
  })

  const [tags, setTags] = useState<string[]>([])
  const [newTag, setNewTag] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (issue) {
      setFormData({
        title: issue.title,
        description: issue.description,
        type: issue.type,
        severity: issue.severity,
        status: issue.status,
        reporter: issue.reporter || '',
        assignee: issue.assignee || '',
        reported_date: issue.reported_date ? issue.reported_date.split('T')[0] : '',
        resolved_date: issue.resolved_date ? issue.resolved_date.split('T')[0] : '',
        impact: issue.impact || '',
        root_cause: issue.root_cause || '',
        resolution: issue.resolution || '',
        tags: issue.tags || [],
      })
      setTags(issue.tags || [])
    } else {
      setFormData({
        title: '',
        description: '',
        type: 'bug',
        severity: 'medium',
        status: 'open',
        reporter: '',
        assignee: '',
        reported_date: new Date().toISOString().split('T')[0],
        impact: '',
        root_cause: '',
        resolution: '',
        tags: [],
      })
      setTags([])
    }
    setNewTag('')
    setError(null)
  }, [issue, open])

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
        type: formData.type,
        severity: formData.severity,
        status: formData.status,
        reporter: formData.reporter?.trim() || undefined,
        assignee: formData.assignee?.trim() || undefined,
        reported_date: formData.reported_date || undefined,
        impact: formData.impact?.trim() || undefined,
        root_cause: formData.root_cause?.trim() || undefined,
        resolution: formData.resolution?.trim() || undefined,
        tags: tags.length > 0 ? tags : undefined,
      }

      if (issue) {
        payload.resolved_date = formData.resolved_date || undefined
        await issueApi.updateIssue(issue.id, payload as IssueUpdate)
      } else {
        await issueApi.createIssue(payload as IssueCreate)
      }

      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Failed to save issue')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{issue ? 'Edit Issue' : 'New Issue'}</DialogTitle>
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
              rows={3}
              required
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              label="Type"
              value={formData.type}
              onChange={(e) => handleChange('type', e.target.value)}
              required
            >
              {issueTypes.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  {type.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              label="Severity"
              value={formData.severity}
              onChange={(e) => handleChange('severity', e.target.value)}
              required
            >
              {issueSeverities.map((severity) => (
                <MenuItem key={severity.value} value={severity.value}>
                  {severity.label}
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
              {issueStatuses.map((status) => (
                <MenuItem key={status.value} value={status.value}>
                  {status.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Reporter"
              value={formData.reporter}
              onChange={(e) => handleChange('reporter', e.target.value)}
              placeholder="Who reported this issue"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Assignee"
              value={formData.assignee}
              onChange={(e) => handleChange('assignee', e.target.value)}
              placeholder="Who is working on this issue"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Reported Date"
              type="date"
              value={formData.reported_date}
              onChange={(e) => handleChange('reported_date', e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {issue && (
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Resolved Date"
                type="date"
                value={formData.resolved_date || ''}
                onChange={(e) => handleChange('resolved_date', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          )}

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Impact"
              value={formData.impact}
              onChange={(e) => handleChange('impact', e.target.value)}
              multiline
              rows={2}
              placeholder="Describe the impact of this issue"
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Root Cause"
              value={formData.root_cause}
              onChange={(e) => handleChange('root_cause', e.target.value)}
              multiline
              rows={2}
              placeholder="What caused this issue"
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Resolution"
              value={formData.resolution}
              onChange={(e) => handleChange('resolution', e.target.value)}
              multiline
              rows={2}
              placeholder="How was this issue resolved"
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
          {loading ? 'Saving...' : issue ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
