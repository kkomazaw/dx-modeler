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
import { workstreamApi } from '@/services/workstreamApi'
import type { Workstream, WorkstreamCreate, WorkstreamUpdate, WorkstreamStatus, WorkstreamPriority } from '@/types/workstream'
import { useAuthStore } from '@/store/auth/authStore'

interface WorkstreamFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  workstream?: Workstream | null
}

const workstreamStatuses: { value: WorkstreamStatus; label: string }[] = [
  { value: 'not_started', label: 'Not Started' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'on_hold', label: 'On Hold' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

const workstreamPriorities: { value: WorkstreamPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
]

export default function WorkstreamFormDialog({
  open,
  onClose,
  onSuccess,
  workstream,
}: WorkstreamFormDialogProps) {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [formData, setFormData] = useState<WorkstreamCreate & { progress?: number }>({
    name: '',
    description: '',
    status: 'not_started',
    priority: 'medium',
    owner: '',
    team_id: '',
    start_date: '',
    end_date: '',
    objectives: [],
    progress: 0,
  })

  const [objectives, setObjectives] = useState<string[]>([])
  const [newObjective, setNewObjective] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (workstream) {
      setFormData({
        name: workstream.name,
        description: workstream.description || '',
        status: workstream.status,
        priority: workstream.priority,
        owner: workstream.owner || '',
        team_id: workstream.team_id || '',
        start_date: workstream.start_date ? workstream.start_date.split('T')[0] : '',
        end_date: workstream.end_date ? workstream.end_date.split('T')[0] : '',
        objectives: workstream.objectives || [],
        progress: workstream.progress,
      })
      setObjectives(workstream.objectives || [])
    } else {
      setFormData({
        name: '',
        description: '',
        status: 'not_started',
        priority: 'medium',
        owner: '',
        team_id: '',
        start_date: '',
        end_date: '',
        objectives: [],
        progress: 0,
      })
      setObjectives([])
    }
    setNewObjective('')
    setError(null)
  }, [workstream, open])

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleAddObjective = () => {
    if (newObjective.trim() && !objectives.includes(newObjective.trim())) {
      const updatedObjectives = [...objectives, newObjective.trim()]
      setObjectives(updatedObjectives)
      setFormData((prev) => ({ ...prev, objectives: updatedObjectives }))
      setNewObjective('')
    }
  }

  const handleRemoveObjective = (objectiveToRemove: string) => {
    const updatedObjectives = objectives.filter((obj) => obj !== objectiveToRemove)
    setObjectives(updatedObjectives)
    setFormData((prev) => ({ ...prev, objectives: updatedObjectives }))
  }

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      setError('Name is required')
      return
    }

    try {
      setLoading(true)
      setError(null)

      const payload: any = {
        name: formData.name.trim(),
        description: formData.description?.trim() || undefined,
        status: formData.status,
        priority: formData.priority,
        owner: formData.owner?.trim() || undefined,
        team_id: formData.team_id?.trim() || undefined,
        start_date: formData.start_date || undefined,
        end_date: formData.end_date || undefined,
        objectives: objectives.length > 0 ? objectives : undefined,
      }

      if (workstream) {
        payload.progress = formData.progress
        await workstreamApi.updateWorkstream(workstream.id, payload as WorkstreamUpdate)
      } else {
        await workstreamApi.createWorkstream(payload as WorkstreamCreate)
      }

      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Failed to save workstream')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{workstream ? 'Edit Workstream' : 'New Workstream'}</DialogTitle>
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
              label="Name"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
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

          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              label="Status"
              value={formData.status}
              onChange={(e) => handleChange('status', e.target.value)}
              required
            >
              {workstreamStatuses.map((status) => (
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
              {workstreamPriorities.map((priority) => (
                <MenuItem key={priority.value} value={priority.value}>
                  {priority.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          {workstream && (
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Progress (%)"
                type="number"
                value={formData.progress ?? 0}
                onChange={(e) => handleChange('progress', Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                inputProps={{ min: 0, max: 100 }}
              />
            </Grid>
          )}

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Owner"
              value={formData.owner}
              onChange={(e) => handleChange('owner', e.target.value)}
              placeholder="Who owns this workstream"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Team ID"
              value={formData.team_id}
              onChange={(e) => handleChange('team_id', e.target.value)}
              placeholder="Associated team ID"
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

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Add Objective"
              value={newObjective}
              onChange={(e) => setNewObjective(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddObjective()
                }
              }}
              placeholder="Key objectives for this workstream"
              InputProps={{
                endAdornment: (
                  <IconButton onClick={handleAddObjective} size="small" disabled={!newObjective.trim()}>
                    <AddIcon />
                  </IconButton>
                ),
              }}
            />
            {objectives.length > 0 && (
              <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                {objectives.map((objective, index) => (
                  <Chip
                    key={index}
                    label={objective}
                    onDelete={() => handleRemoveObjective(objective)}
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
          {loading ? 'Saving...' : workstream ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
