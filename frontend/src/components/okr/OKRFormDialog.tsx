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
import { okrApi } from '@/services/okrApi'
import type { OKR, OKRCreate, OKRUpdate, OKRStatus } from '@/types/okr'

interface OKRFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  strategyId: string
  okr?: OKR | null
}

const statusOptions: OKRStatus[] = ['draft', 'active', 'completed', 'cancelled']
const quarters = ['Q1', 'Q2', 'Q3', 'Q4']

export default function OKRFormDialog({
  open,
  onClose,
  onSuccess,
  strategyId,
  okr,
}: OKRFormDialogProps) {
  const currentYear = new Date().getFullYear()

  const [formData, setFormData] = useState({
    objective: '',
    description: '',
    quarter: '',
    year: currentYear,
    status: 'draft' as OKRStatus,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (okr) {
      setFormData({
        objective: okr.objective,
        description: okr.description || '',
        quarter: okr.quarter || '',
        year: okr.year,
        status: okr.status,
      })
    } else {
      setFormData({
        objective: '',
        description: '',
        quarter: '',
        year: currentYear,
        status: 'draft',
      })
    }
    setError(null)
  }, [okr, open])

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
      if (okr) {
        // Update existing OKR
        const updateData: OKRUpdate = {
          objective: formData.objective,
          description: formData.description || undefined,
          quarter: formData.quarter || undefined,
          year: formData.year,
          status: formData.status,
        }
        await okrApi.updateOKR(okr.id, updateData)
      } else {
        // Create new OKR
        const createData: OKRCreate = {
          strategy_id: strategyId,
          objective: formData.objective,
          description: formData.description || undefined,
          quarter: formData.quarter || undefined,
          year: formData.year,
          status: formData.status,
        }
        await okrApi.createOKR(strategyId, createData)
      }

      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to save OKR')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{okr ? 'Edit OKR' : 'Create OKR'}</DialogTitle>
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
                label="Objective"
                value={formData.objective}
                onChange={handleChange('objective')}
                disabled={loading}
                helperText="What do you want to accomplish? Be specific and inspiring."
                multiline
                rows={2}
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
                helperText="Additional context about this objective"
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                select
                label="Quarter"
                value={formData.quarter}
                onChange={handleChange('quarter')}
                disabled={loading}
                helperText="Optional"
              >
                <MenuItem value="">None</MenuItem>
                {quarters.map((q) => (
                  <MenuItem key={q} value={q}>
                    {q}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                type="number"
                label="Year"
                value={formData.year}
                onChange={handleChange('year')}
                disabled={loading}
                required
                inputProps={{ min: 2020, max: 2030 }}
              />
            </Grid>

            <Grid item xs={12} sm={4}>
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
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Saving...' : okr ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
