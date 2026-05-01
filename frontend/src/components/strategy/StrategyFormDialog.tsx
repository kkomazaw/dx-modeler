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
import { strategyApi } from '@/services/strategyApi'
import type { Strategy, StrategyCreate, StrategyUpdate, StrategyStatus, MaturityLevel } from '@/types/strategy'
import { useAuthStore } from '@/store/auth/authStore'

interface StrategyFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  strategy?: Strategy | null
}

const statusOptions: StrategyStatus[] = ['draft', 'active', 'archived']
const maturityLevelOptions: MaturityLevel[] = ['initial', 'developing', 'defined', 'managed', 'optimizing']

export default function StrategyFormDialog({
  open,
  onClose,
  onSuccess,
  strategy,
}: StrategyFormDialogProps) {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [formData, setFormData] = useState({
    name: '',
    vision: '',
    mission: '',
    maturity_level: 'initial' as MaturityLevel,
    status: 'draft' as StrategyStatus,
    start_date: '',
    end_date: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (strategy) {
      setFormData({
        name: strategy.name,
        vision: strategy.vision,
        mission: strategy.mission || '',
        maturity_level: strategy.maturity_level || 'initial',
        status: strategy.status,
        start_date: strategy.start_date || '',
        end_date: strategy.end_date || '',
      })
    } else {
      setFormData({
        name: '',
        vision: '',
        mission: '',
        maturity_level: 'initial',
        status: 'draft',
        start_date: '',
        end_date: '',
      })
    }
    setError(null)
  }, [strategy, open])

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
      if (strategy) {
        // Update existing strategy
        const updateData: StrategyUpdate = {
          name: formData.name,
          vision: formData.vision,
          mission: formData.mission || undefined,
          maturity_level: formData.maturity_level,
          status: formData.status,
          start_date: formData.start_date || undefined,
          end_date: formData.end_date || undefined,
        }
        await strategyApi.updateStrategy(strategy.id, updateData)
      } else {
        // Create new strategy
        const createData: StrategyCreate = {
          organization_id: organizationId,
          name: formData.name,
          vision: formData.vision,
          mission: formData.mission || undefined,
          maturity_level: formData.maturity_level,
          status: formData.status,
          start_date: formData.start_date || undefined,
          end_date: formData.end_date || undefined,
        }
        await strategyApi.createStrategy(createData)
      }

      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to save strategy')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{strategy ? 'Edit Strategy' : 'Create Strategy'}</DialogTitle>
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
                label="Strategy Name"
                value={formData.name}
                onChange={handleChange('name')}
                disabled={loading}
                helperText="Clear, concise name for this digital transformation strategy"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                multiline
                rows={3}
                label="Vision"
                value={formData.vision}
                onChange={handleChange('vision')}
                disabled={loading}
                helperText="Long-term vision for digital transformation"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Mission"
                value={formData.mission}
                onChange={handleChange('mission')}
                disabled={loading}
                helperText="How the organization will achieve the vision"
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
                    {status}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Maturity Level"
                value={formData.maturity_level}
                onChange={handleChange('maturity_level')}
                disabled={loading}
              >
                {maturityLevelOptions.map((level) => (
                  <MenuItem key={level} value={level}>
                    {level}
                  </MenuItem>
                ))}
              </TextField>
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
                label="End Date"
                value={formData.end_date}
                onChange={handleChange('end_date')}
                disabled={loading}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Saving...' : strategy ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
