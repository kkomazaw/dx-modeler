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
} from '@mui/material'
import { epicApi } from '@/services/initiativeApi'
import type { Epic, EpicCreate, EpicUpdate, EpicStatus } from '@/types/initiative'

interface EpicFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  initiativeId: string
  epic?: Epic | null
}

const statusOptions: EpicStatus[] = ['backlog', 'planned', 'in_progress', 'done', 'cancelled']

export default function EpicFormDialog({
  open,
  onClose,
  onSuccess,
  initiativeId,
  epic,
}: EpicFormDialogProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    acceptance_criteria: '',
    status: 'backlog' as EpicStatus,
    start_date: '',
    target_date: '',
    priority: 0,
    labels: '',
    technical_notes: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (epic) {
      setFormData({
        name: epic.name,
        description: epic.description,
        acceptance_criteria: epic.acceptance_criteria || '',
        status: epic.status,
        start_date: epic.start_date || '',
        target_date: epic.target_date || '',
        priority: epic.priority,
        labels: epic.labels?.join(', ') || '',
        technical_notes: epic.technical_notes || '',
      })
    } else {
      setFormData({
        name: '',
        description: '',
        acceptance_criteria: '',
        status: 'backlog',
        start_date: '',
        target_date: '',
        priority: 0,
        labels: '',
        technical_notes: '',
      })
    }
    setError(null)
  }, [epic, open])

  const handleChange = (field: string) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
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

      if (epic) {
        // Update existing epic
        const updateData: EpicUpdate = {
          name: formData.name,
          description: formData.description,
          acceptance_criteria: formData.acceptance_criteria || undefined,
          status: formData.status,
          start_date: formData.start_date || undefined,
          target_date: formData.target_date || undefined,
          priority: formData.priority,
          labels: labels.length > 0 ? labels : undefined,
          technical_notes: formData.technical_notes || undefined,
        }
        await epicApi.updateEpic(epic.id, updateData)
      } else {
        // Create new epic
        const createData: EpicCreate = {
          name: formData.name,
          description: formData.description,
          acceptance_criteria: formData.acceptance_criteria || undefined,
          status: formData.status,
          start_date: formData.start_date || undefined,
          target_date: formData.target_date || undefined,
          priority: formData.priority,
          labels: labels.length > 0 ? labels : undefined,
          technical_notes: formData.technical_notes || undefined,
          initiative_id: initiativeId,
        }
        await epicApi.createEpic(initiativeId, createData)
      }

      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to save epic')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{epic ? 'Edit Epic' : 'Create Epic'}</DialogTitle>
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
                label="Epic Name"
                value={formData.name}
                onChange={handleChange('name')}
                disabled={loading}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                multiline
                rows={3}
                label="Description"
                value={formData.description}
                onChange={handleChange('description')}
                disabled={loading}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Acceptance Criteria"
                value={formData.acceptance_criteria}
                onChange={handleChange('acceptance_criteria')}
                disabled={loading}
                helperText="Define what needs to be done for this epic to be considered complete"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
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

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Priority"
                value={formData.priority}
                onChange={handleChange('priority')}
                disabled={loading}
                inputProps={{ min: 0 }}
                helperText="Higher number = higher priority"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="date"
                label="Start Date"
                value={formData.start_date}
                onChange={handleChange('start_date')}
                disabled={loading}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="date"
                label="Target Date"
                value={formData.target_date}
                onChange={handleChange('target_date')}
                disabled={loading}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Labels"
                value={formData.labels}
                onChange={handleChange('labels')}
                disabled={loading}
                helperText="Comma-separated tags (e.g., frontend, api, critical)"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Technical Notes"
                value={formData.technical_notes}
                onChange={handleChange('technical_notes')}
                disabled={loading}
                helperText="Technical implementation details or constraints"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Saving...' : epic ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
