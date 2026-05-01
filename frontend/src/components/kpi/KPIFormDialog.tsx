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
import { kpiApi } from '@/services/kpiApi'
import { useAuthStore } from '@/store/auth/authStore'
import type { KPI, KPICreate, KPIUpdate, KPIStatus, KPICategory, KPIFrequency } from '@/types/kpi'

interface KPIFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  kpi?: KPI | null
}

const categoryOptions: KPICategory[] = [
  'business',
  'technical',
  'customer',
  'process',
  'financial',
  'quality',
]

const statusOptions: KPIStatus[] = [
  'on_track',
  'at_risk',
  'off_track',
  'achieved',
]

const frequencyOptions: KPIFrequency[] = [
  'daily',
  'weekly',
  'monthly',
  'quarterly',
  'yearly',
]

export default function KPIFormDialog({
  open,
  onClose,
  onSuccess,
  kpi,
}: KPIFormDialogProps) {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'business' as KPICategory,
    metric_name: '',
    baseline_value: '',
    target_value: '',
    current_value: '',
    unit: '',
    frequency: 'monthly' as KPIFrequency,
    status: 'on_track' as KPIStatus,
    owner: '',
    data_source: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (kpi) {
      setFormData({
        name: kpi.name,
        description: kpi.description || '',
        category: kpi.category,
        metric_name: kpi.metric_name,
        baseline_value: kpi.baseline_value?.toString() || '',
        target_value: kpi.target_value.toString(),
        current_value: kpi.current_value.toString(),
        unit: kpi.unit || '',
        frequency: kpi.frequency,
        status: kpi.status,
        owner: kpi.owner || '',
        data_source: kpi.data_source || '',
      })
    } else {
      setFormData({
        name: '',
        description: '',
        category: 'business',
        metric_name: '',
        baseline_value: '',
        target_value: '',
        current_value: '0',
        unit: '',
        frequency: 'monthly',
        status: 'on_track',
        owner: '',
        data_source: '',
      })
    }
    setError(null)
  }, [kpi, open])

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
      if (kpi) {
        // Update existing KPI
        const updateData: KPIUpdate = {
          name: formData.name,
          description: formData.description || undefined,
          category: formData.category,
          metric_name: formData.metric_name,
          baseline_value: formData.baseline_value ? parseFloat(formData.baseline_value) : undefined,
          target_value: parseFloat(formData.target_value),
          current_value: parseFloat(formData.current_value),
          unit: formData.unit || undefined,
          frequency: formData.frequency,
          status: formData.status,
          owner: formData.owner || undefined,
          data_source: formData.data_source || undefined,
        }
        await kpiApi.updateKPI(kpi.id, updateData)
      } else {
        // Create new KPI
        const createData: KPICreate = {
          name: formData.name,
          description: formData.description || undefined,
          category: formData.category,
          metric_name: formData.metric_name,
          baseline_value: formData.baseline_value ? parseFloat(formData.baseline_value) : undefined,
          target_value: parseFloat(formData.target_value),
          current_value: formData.current_value ? parseFloat(formData.current_value) : undefined,
          unit: formData.unit || undefined,
          frequency: formData.frequency,
          status: formData.status,
          owner: formData.owner || undefined,
          data_source: formData.data_source || undefined,
        }
        await kpiApi.createKPI(createData)
      }

      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to save KPI')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{kpi ? 'Edit KPI' : 'Create KPI'}</DialogTitle>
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
                label="KPI Name"
                value={formData.name}
                onChange={handleChange('name')}
                disabled={loading}
                helperText="A clear, descriptive name for this KPI"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Description"
                value={formData.description}
                onChange={handleChange('description')}
                disabled={loading}
                helperText="What does this KPI measure and why is it important?"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                required
                label="Category"
                value={formData.category}
                onChange={handleChange('category')}
                disabled={loading}
              >
                {categoryOptions.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                required
                label="Measurement Frequency"
                value={formData.frequency}
                onChange={handleChange('frequency')}
                disabled={loading}
              >
                {frequencyOptions.map((freq) => (
                  <MenuItem key={freq} value={freq}>
                    {freq}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="Metric Name"
                value={formData.metric_name}
                onChange={handleChange('metric_name')}
                disabled={loading}
                helperText="e.g., Monthly Revenue, User Satisfaction"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Unit"
                value={formData.unit}
                onChange={handleChange('unit')}
                disabled={loading}
                helperText="e.g., %, USD, users, points"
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
                helperText="Starting point (optional)"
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
                label="Owner"
                value={formData.owner}
                onChange={handleChange('owner')}
                disabled={loading}
                helperText="Person or team responsible"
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
                label="Data Source"
                value={formData.data_source}
                onChange={handleChange('data_source')}
                disabled={loading}
                helperText="Where does this data come from?"
              />
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                  Example: "Customer Satisfaction Score"
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  • Metric: CSAT Score
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block">
                  • Baseline: 3.5, Target: 4.5, Unit: points (out of 5)
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block">
                  • Category: Customer, Frequency: Monthly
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
            {loading ? 'Saving...' : kpi ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
