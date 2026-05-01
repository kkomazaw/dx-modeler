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
} from '@mui/material'
import { initiativeApi } from '@/services/initiativeApi'
import type { Initiative, InitiativeCreate, InitiativeUpdate, InitiativeStatus, InitiativePriority } from '@/types/initiative'
import { useAuthStore } from '@/store/auth/authStore'

interface InitiativeFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  initiative?: Initiative | null
  strategyId?: string
  okrId?: string
}

const statusOptions: InitiativeStatus[] = ['planned', 'in_progress', 'on_hold', 'completed', 'cancelled']
const priorityOptions: InitiativePriority[] = ['low', 'medium', 'high', 'critical']

export default function InitiativeFormDialog({
  open,
  onClose,
  onSuccess,
  initiative,
  strategyId,
  okrId,
}: InitiativeFormDialogProps) {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    business_value: '',
    status: 'planned' as InitiativeStatus,
    priority: 'medium' as InitiativePriority,
    start_date: '',
    target_date: '',
    budget: '',
    estimated_effort_weeks: '',
    success_criteria: '',
    risks: '',
    dependencies: '',
    tags: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (initiative) {
      setFormData({
        name: initiative.name,
        description: initiative.description || '',
        business_value: initiative.business_value || '',
        status: initiative.status,
        priority: initiative.priority,
        start_date: initiative.start_date || '',
        target_date: initiative.target_date || '',
        budget: initiative.budget?.toString() || '',
        estimated_effort_weeks: initiative.estimated_effort_weeks?.toString() || '',
        success_criteria: initiative.success_criteria || '',
        risks: initiative.risks || '',
        dependencies: initiative.dependencies || '',
        tags: initiative.tags?.join(', ') || '',
      })
    } else {
      setFormData({
        name: '',
        description: '',
        business_value: '',
        status: 'planned',
        priority: 'medium',
        start_date: '',
        target_date: '',
        budget: '',
        estimated_effort_weeks: '',
        success_criteria: '',
        risks: '',
        dependencies: '',
        tags: '',
      })
    }
    setError(null)
  }, [initiative, open])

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
      const tags = formData.tags
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t.length > 0)

      if (initiative) {
        // Update existing initiative
        const updateData: InitiativeUpdate = {
          name: formData.name,
          description: formData.description || undefined,
          business_value: formData.business_value || undefined,
          status: formData.status,
          priority: formData.priority,
          start_date: formData.start_date || undefined,
          target_date: formData.target_date || undefined,
          budget: formData.budget ? parseFloat(formData.budget) : undefined,
          estimated_effort_weeks: formData.estimated_effort_weeks ? parseInt(formData.estimated_effort_weeks) : undefined,
          success_criteria: formData.success_criteria || undefined,
          risks: formData.risks || undefined,
          dependencies: formData.dependencies || undefined,
          tags: tags.length > 0 ? tags : undefined,
        }
        await initiativeApi.updateInitiative(initiative.id, updateData)
      } else {
        // Create new initiative
        const createData: InitiativeCreate = {
          name: formData.name,
          description: formData.description || undefined,
          business_value: formData.business_value || undefined,
          status: formData.status,
          priority: formData.priority,
          start_date: formData.start_date || undefined,
          target_date: formData.target_date || undefined,
          budget: formData.budget ? parseFloat(formData.budget) : undefined,
          estimated_effort_weeks: formData.estimated_effort_weeks ? parseInt(formData.estimated_effort_weeks) : undefined,
          success_criteria: formData.success_criteria || undefined,
          risks: formData.risks || undefined,
          dependencies: formData.dependencies || undefined,
          tags: tags.length > 0 ? tags : undefined,
          organization_id: organizationId,
          strategy_id: strategyId,
          okr_id: okrId,
        }
        await initiativeApi.createInitiative(createData)
      }

      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to save initiative')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{initiative ? 'Edit Initiative' : 'Create Initiative'}</DialogTitle>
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
                label="Initiative Name"
                value={formData.name}
                onChange={handleChange('name')}
                disabled={loading}
                helperText="Clear, concise name for this initiative"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={3}
                label="Description"
                value={formData.description}
                onChange={handleChange('description')}
                disabled={loading}
                helperText="Detailed description of what this initiative will deliver"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Business Value"
                value={formData.business_value}
                onChange={handleChange('business_value')}
                disabled={loading}
                helperText="Expected business outcomes and value proposition"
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

            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom sx={{ mt: 1 }}>
                Timeline
              </Typography>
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
              <Typography variant="subtitle2" gutterBottom sx={{ mt: 1 }}>
                Resources
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Budget"
                value={formData.budget}
                onChange={handleChange('budget')}
                disabled={loading}
                inputProps={{ min: 0, step: 0.01 }}
                helperText="Total budget allocation"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="number"
                label="Estimated Effort (weeks)"
                value={formData.estimated_effort_weeks}
                onChange={handleChange('estimated_effort_weeks')}
                disabled={loading}
                inputProps={{ min: 0 }}
                helperText="Estimated duration in weeks"
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom sx={{ mt: 1 }}>
                Additional Details
              </Typography>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Success Criteria"
                value={formData.success_criteria}
                onChange={handleChange('success_criteria')}
                disabled={loading}
                helperText="How will success be measured?"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Risks"
                value={formData.risks}
                onChange={handleChange('risks')}
                disabled={loading}
                helperText="Known risks and mitigation strategies"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Dependencies"
                value={formData.dependencies}
                onChange={handleChange('dependencies')}
                disabled={loading}
                helperText="Dependencies on other initiatives or external factors"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Tags"
                value={formData.tags}
                onChange={handleChange('tags')}
                disabled={loading}
                helperText="Comma-separated tags (e.g., digital-transformation, customer-experience)"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Saving...' : initiative ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
