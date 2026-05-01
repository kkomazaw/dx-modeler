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
} from '@mui/material'
import { milestoneApi } from '@/services/roadmapApi'
import type {
  Milestone,
  MilestoneCreate,
  MilestoneUpdate,
  MilestoneType,
} from '@/types/roadmap'
import { useAuthStore } from '@/store/auth/authStore'

interface MilestoneFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  milestone?: Milestone | null
}

const milestoneTypes: MilestoneType[] = ['release', 'deadline', 'review', 'launch', 'other']

const milestoneStatuses = ['upcoming', 'in_progress', 'completed', 'delayed'] as const

export default function MilestoneFormDialog({
  open,
  onClose,
  onSuccess,
  milestone,
}: MilestoneFormDialogProps) {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [formData, setFormData] = useState<Partial<MilestoneCreate & MilestoneUpdate>>({
    name: '',
    description: '',
    milestone_type: 'release',
    target_date: new Date().toISOString().split('T')[0],
    status: 'upcoming',
    owner: '',
    related_items: [],
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (milestone) {
      setFormData({
        name: milestone.name,
        description: milestone.description || '',
        milestone_type: milestone.milestone_type,
        target_date: milestone.target_date.split('T')[0],
        status: milestone.status,
        owner: milestone.owner || '',
        related_items: milestone.related_items || [],
      })
    } else {
      setFormData({
        name: '',
        description: '',
        milestone_type: 'release',
        target_date: new Date().toISOString().split('T')[0],
        status: 'upcoming',
        owner: '',
        related_items: [],
      })
    }
    setError(null)
  }, [milestone, open])

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async () => {
    try {
      setLoading(true)
      setError(null)

      if (!formData.name?.trim()) {
        throw new Error('Name is required')
      }

      if (!formData.target_date) {
        throw new Error('Target date is required')
      }

      if (milestone) {
        // Update existing milestone
        const updateData: MilestoneUpdate = {}
        if (formData.name) updateData.name = formData.name
        if (formData.description !== undefined) updateData.description = formData.description
        if (formData.milestone_type) updateData.milestone_type = formData.milestone_type as MilestoneType
        if (formData.target_date) updateData.target_date = formData.target_date
        if (formData.status) updateData.status = formData.status as 'upcoming' | 'in_progress' | 'completed' | 'delayed'
        if (formData.owner !== undefined) updateData.owner = formData.owner
        if (formData.related_items) updateData.related_items = formData.related_items

        await milestoneApi.updateMilestone(milestone.id, updateData)
      } else {
        // Create new milestone
        const createData: MilestoneCreate = {
          name: formData.name,
          description: formData.description,
          milestone_type: formData.milestone_type as MilestoneType,
          target_date: formData.target_date,
          status: formData.status as 'upcoming' | 'in_progress' | 'completed' | 'delayed',
          owner: formData.owner,
          related_items: formData.related_items,
        }

        await milestoneApi.createMilestone(createData)
      }

      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Failed to save milestone')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{milestone ? 'Edit Milestone' : 'Create Milestone'}</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            label="Name"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            fullWidth
            required
          />

          <TextField
            label="Description"
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            multiline
            rows={3}
            fullWidth
          />

          <FormControl fullWidth>
            <InputLabel>Milestone Type</InputLabel>
            <Select
              value={formData.milestone_type}
              label="Milestone Type"
              onChange={(e) => handleChange('milestone_type', e.target.value)}
            >
              {milestoneTypes.map((type) => (
                <MenuItem key={type} value={type}>
                  {type.toUpperCase()}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            label="Target Date"
            type="date"
            value={formData.target_date}
            onChange={(e) => handleChange('target_date', e.target.value)}
            fullWidth
            required
            InputLabelProps={{ shrink: true }}
          />

          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>
            <Select
              value={formData.status}
              label="Status"
              onChange={(e) => handleChange('status', e.target.value)}
            >
              {milestoneStatuses.map((status) => (
                <MenuItem key={status} value={status}>
                  {status.replace('_', ' ').toUpperCase()}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            label="Owner"
            value={formData.owner}
            onChange={(e) => handleChange('owner', e.target.value)}
            fullWidth
            helperText="Person responsible for this milestone"
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}>
          {loading ? 'Saving...' : milestone ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
