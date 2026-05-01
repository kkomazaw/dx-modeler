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
} from '@mui/material'
import { Add as AddIcon } from '@mui/icons-material'
import { retrospectiveApi } from '@/services/retrospectiveApi'
import { useAuthStore } from '@/store/auth/authStore'
import type { Retrospective, RetrospectiveCreate, RetrospectiveUpdate, RetrospectiveStatus } from '@/types/retrospective'

interface RetrospectiveFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  retrospective?: Retrospective | null
}

const statusOptions: RetrospectiveStatus[] = [
  'planned',
  'in_progress',
  'completed',
  'cancelled',
]

export default function RetrospectiveFormDialog({
  open,
  onClose,
  onSuccess,
  retrospective,
}: RetrospectiveFormDialogProps) {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    status: 'planned' as RetrospectiveStatus,
    facilitator: '',
    summary: '',
  })
  const [participants, setParticipants] = useState<string[]>([])
  const [newParticipant, setNewParticipant] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (retrospective) {
      setFormData({
        title: retrospective.title,
        description: retrospective.description || '',
        date: retrospective.date.split('T')[0],
        status: retrospective.status,
        facilitator: retrospective.facilitator || '',
        summary: retrospective.summary || '',
      })
      setParticipants(retrospective.participants || [])
    } else {
      setFormData({
        title: '',
        description: '',
        date: new Date().toISOString().split('T')[0],
        status: 'planned',
        facilitator: '',
        summary: '',
      })
      setParticipants([])
    }
    setNewParticipant('')
    setError(null)
  }, [retrospective, open])

  const handleChange = (field: string) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }))
  }

  const handleAddParticipant = () => {
    if (newParticipant.trim() && !participants.includes(newParticipant.trim())) {
      setParticipants([...participants, newParticipant.trim()])
      setNewParticipant('')
    }
  }

  const handleRemoveParticipant = (participant: string) => {
    setParticipants(participants.filter((p) => p !== participant))
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (retrospective) {
        // Update existing retrospective
        const updateData: RetrospectiveUpdate = {
          title: formData.title,
          description: formData.description || undefined,
          date: formData.date,
          status: formData.status,
          facilitator: formData.facilitator || undefined,
          participants: participants.length > 0 ? participants : undefined,
          summary: formData.summary || undefined,
        }
        await retrospectiveApi.updateRetrospective(retrospective.id, updateData)
      } else {
        // Create new retrospective
        const createData: RetrospectiveCreate = {
          title: formData.title,
          description: formData.description || undefined,
          date: formData.date,
          status: formData.status,
          facilitator: formData.facilitator || undefined,
          participants: participants.length > 0 ? participants : undefined,
        }
        await retrospectiveApi.createRetrospective(createData)
      }

      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to save retrospective')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{retrospective ? 'Edit Retrospective' : 'Create Retrospective'}</DialogTitle>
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
                label="Title"
                value={formData.title}
                onChange={handleChange('title')}
                disabled={loading}
                helperText="e.g., Sprint 24 Retrospective, Q2 Team Retro"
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
                helperText="Optional context about this retrospective session"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                type="date"
                label="Date"
                value={formData.date}
                onChange={handleChange('date')}
                disabled={loading}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                required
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

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Facilitator"
                value={formData.facilitator}
                onChange={handleChange('facilitator')}
                disabled={loading}
                helperText="Person leading the retrospective"
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom sx={{ mt: 1 }}>
                Participants
              </Typography>
              <Box display="flex" gap={1} mb={1}>
                <TextField
                  size="small"
                  fullWidth
                  label="Add participant"
                  value={newParticipant}
                  onChange={(e) => setNewParticipant(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddParticipant()
                    }
                  }}
                  disabled={loading}
                  placeholder="Enter name"
                />
                <Button
                  variant="outlined"
                  onClick={handleAddParticipant}
                  disabled={loading || !newParticipant.trim()}
                  startIcon={<AddIcon />}
                >
                  Add
                </Button>
              </Box>
              {participants.length > 0 && (
                <Box display="flex" gap={0.5} flexWrap="wrap">
                  {participants.map((participant, index) => (
                    <Chip
                      key={index}
                      label={participant}
                      onDelete={() => handleRemoveParticipant(participant)}
                      size="small"
                    />
                  ))}
                </Box>
              )}
            </Grid>

            {retrospective && (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Summary"
                  value={formData.summary}
                  onChange={handleChange('summary')}
                  disabled={loading}
                  helperText="Key takeaways and conclusions from this retrospective"
                />
              </Grid>
            )}

            <Grid item xs={12}>
              <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                  Example: "Sprint 24 Retrospective"
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  • Date: 2024-03-15
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block">
                  • Facilitator: John Doe
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block">
                  • Participants: Team members who attended
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Saving...' : retrospective ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
