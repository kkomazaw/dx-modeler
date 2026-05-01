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
import { keyResultApi } from '@/services/okrApi'
import type { KeyResult, KeyResultCreate, KeyResultUpdate, KeyResultStatus } from '@/types/okr'

interface KeyResultFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  okrId: string
  keyResult?: KeyResult | null
}

const statusOptions: KeyResultStatus[] = ['on_track', 'at_risk', 'behind', 'completed']

export default function KeyResultFormDialog({
  open,
  onClose,
  onSuccess,
  okrId,
  keyResult,
}: KeyResultFormDialogProps) {
  const [formData, setFormData] = useState({
    description: '',
    metric_name: '',
    baseline_value: '',
    target_value: '',
    current_value: '',
    unit: '',
    due_date: '',
    status: 'on_track' as KeyResultStatus,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (keyResult) {
      setFormData({
        description: keyResult.description,
        metric_name: keyResult.metric_name,
        baseline_value: keyResult.baseline_value?.toString() || '',
        target_value: keyResult.target_value.toString(),
        current_value: keyResult.current_value.toString(),
        unit: keyResult.unit || '',
        due_date: keyResult.due_date || '',
        status: keyResult.status,
      })
    } else {
      setFormData({
        description: '',
        metric_name: '',
        baseline_value: '',
        target_value: '',
        current_value: '0',
        unit: '',
        due_date: '',
        status: 'on_track',
      })
    }
    setError(null)
  }, [keyResult, open])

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
      if (keyResult) {
        // Update existing key result
        const updateData: KeyResultUpdate = {
          description: formData.description,
          metric_name: formData.metric_name,
          baseline_value: formData.baseline_value ? parseFloat(formData.baseline_value) : undefined,
          target_value: parseFloat(formData.target_value),
          current_value: parseFloat(formData.current_value),
          unit: formData.unit || undefined,
          due_date: formData.due_date || undefined,
          status: formData.status,
        }
        await keyResultApi.updateKeyResult(keyResult.id, updateData)
      } else {
        // Create new key result
        const createData: KeyResultCreate = {
          description: formData.description,
          metric_name: formData.metric_name,
          baseline_value: formData.baseline_value ? parseFloat(formData.baseline_value) : undefined,
          target_value: parseFloat(formData.target_value),
          current_value: formData.current_value ? parseFloat(formData.current_value) : undefined,
          unit: formData.unit || undefined,
          due_date: formData.due_date || undefined,
          status: formData.status,
        }
        await keyResultApi.createKeyResult(okrId, createData)
      }

      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to save key result')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{keyResult ? 'Edit Key Result' : 'Create Key Result'}</DialogTitle>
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
                label="Description"
                value={formData.description}
                onChange={handleChange('description')}
                disabled={loading}
                helperText="What measurable result will indicate success?"
                multiline
                rows={2}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="Metric Name"
                value={formData.metric_name}
                onChange={handleChange('metric_name')}
                disabled={loading}
                helperText="e.g., Revenue, User Count, Conversion Rate"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Unit"
                value={formData.unit}
                onChange={handleChange('unit')}
                disabled={loading}
                helperText="e.g., %, USD, users"
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom sx={{ mt: 1 }}>
                Values
              </Typography>
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                type="number"
                label="Baseline Value"
                value={formData.baseline_value}
                onChange={handleChange('baseline_value')}
                disabled={loading}
                helperText="Starting point"
                inputProps={{ step: 'any' }}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                required
                type="number"
                label="Target Value"
                value={formData.target_value}
                onChange={handleChange('target_value')}
                disabled={loading}
                helperText="Goal to achieve"
                inputProps={{ step: 'any' }}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                type="number"
                label="Current Value"
                value={formData.current_value}
                onChange={handleChange('current_value')}
                disabled={loading}
                helperText="Current progress"
                inputProps={{ step: 'any' }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="date"
                label="Due Date"
                value={formData.due_date}
                onChange={handleChange('due_date')}
                disabled={loading}
                InputLabelProps={{ shrink: true }}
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

            <Grid item xs={12}>
              <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                  Example: "Increase monthly active users from 10,000 to 50,000 by Q4"
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  • Metric Name: Monthly Active Users
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block">
                  • Baseline: 10000, Target: 50000, Unit: users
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
            {loading ? 'Saving...' : keyResult ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
