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
} from '@mui/material'
import { userResearchApi } from '@/services/userResearchApi'
import type { UserResearch, UserResearchCreate, UserResearchUpdate, ResearchType, ResearchStatus } from '@/types/userResearch'
import { useAuthStore } from '@/store/auth/authStore'

interface UserResearchFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  research?: UserResearch | null
}

const researchTypes: { value: ResearchType; label: string }[] = [
  { value: 'user_interview', label: 'User Interview' },
  { value: 'usability_test', label: 'Usability Test' },
  { value: 'survey', label: 'Survey' },
  { value: 'field_study', label: 'Field Study' },
  { value: 'analytics_review', label: 'Analytics Review' },
  { value: 'competitive_analysis', label: 'Competitive Analysis' },
]

const researchStatuses: { value: ResearchStatus; label: string }[] = [
  { value: 'planned', label: 'Planned' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export default function UserResearchFormDialog({
  open,
  onClose,
  onSuccess,
  research,
}: UserResearchFormDialogProps) {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [formData, setFormData] = useState<UserResearchCreate & { summary?: string }>({
    title: '',
    description: '',
    type: 'user_interview',
    status: 'planned',
    researcher: '',
    participants_count: undefined,
    start_date: '',
    end_date: '',
    summary: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (research) {
      setFormData({
        title: research.title,
        description: research.description || '',
        type: research.type,
        status: research.status,
        researcher: research.researcher || '',
        participants_count: research.participants_count,
        start_date: research.start_date ? research.start_date.split('T')[0] : '',
        end_date: research.end_date ? research.end_date.split('T')[0] : '',
        summary: research.summary || '',
      })
    } else {
      setFormData({
        title: '',
        description: '',
        type: 'user_interview',
        status: 'planned',
        researcher: '',
        participants_count: undefined,
        start_date: '',
        end_date: '',
        summary: '',
      })
    }
    setError(null)
  }, [research, open])

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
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
        type: formData.type,
        status: formData.status,
        researcher: formData.researcher?.trim() || undefined,
        participants_count: formData.participants_count,
        start_date: formData.start_date || undefined,
        end_date: formData.end_date || undefined,
      }

      if (research) {
        // Include summary only for updates
        payload.summary = formData.summary?.trim() || undefined
        await userResearchApi.updateResearch(research.id, payload as UserResearchUpdate)
      } else {
        await userResearchApi.createResearch(payload as UserResearchCreate)
      }

      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Failed to save research')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{research ? 'Edit Research' : 'New Research'}</DialogTitle>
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
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              select
              label="Type"
              value={formData.type}
              onChange={(e) => handleChange('type', e.target.value)}
              required
            >
              {researchTypes.map((type) => (
                <MenuItem key={type.value} value={type.value}>
                  {type.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              select
              label="Status"
              value={formData.status}
              onChange={(e) => handleChange('status', e.target.value)}
              required
            >
              {researchStatuses.map((status) => (
                <MenuItem key={status.value} value={status.value}>
                  {status.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Researcher"
              value={formData.researcher}
              onChange={(e) => handleChange('researcher', e.target.value)}
              placeholder="Name of the researcher"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Participants Count"
              type="number"
              value={formData.participants_count ?? ''}
              onChange={(e) => handleChange('participants_count', e.target.value ? parseInt(e.target.value) : undefined)}
              inputProps={{ min: 0 }}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Start Date"
              type="date"
              value={formData.start_date}
              onChange={(e) => handleChange('start_date', e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="End Date"
              type="date"
              value={formData.end_date}
              onChange={(e) => handleChange('end_date', e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {research && (
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Summary"
                value={formData.summary}
                onChange={(e) => handleChange('summary', e.target.value)}
                multiline
                rows={4}
                placeholder="Summarize the key findings and outcomes of this research"
              />
            </Grid>
          )}
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}>
          {loading ? 'Saving...' : research ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
