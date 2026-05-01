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
import { reportApi } from '@/services/reportApi'
import type {
  ReportCreate,
  ReportType,
  ReportFormat,
} from '@/types/report'
import { useAuthStore } from '@/store/auth/authStore'

interface ReportFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

const reportTypes: ReportType[] = [
  'executive_summary',
  'strategy_review',
  'okr_progress',
  'initiative_status',
  'team_performance',
  'risk_assessment',
  'delivery_metrics',
  'custom',
]

const reportFormats: ReportFormat[] = ['pdf', 'excel', 'csv', 'json', 'html']

export default function ReportFormDialog({
  open,
  onClose,
  onSuccess,
}: ReportFormDialogProps) {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [formData, setFormData] = useState<Partial<ReportCreate>>({
    name: '',
    description: '',
    report_type: 'executive_summary',
    format: 'pdf',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setFormData({
        name: '',
        description: '',
        report_type: 'executive_summary',
        format: 'pdf',
      })
      setError(null)
    }
  }, [open])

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

      if (!formData.report_type) {
        throw new Error('Report type is required')
      }

      if (!formData.format) {
        throw new Error('Format is required')
      }

      const createData: ReportCreate = {
        name: formData.name,
        description: formData.description,
        report_type: formData.report_type as ReportType,
        format: formData.format as ReportFormat,
      }

      const report = await reportApi.createReport(createData)

      // Automatically generate the report
      await reportApi.generateReport(report.id)

      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Failed to create report')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Generate Report</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            label="Report Name"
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
            <InputLabel>Report Type</InputLabel>
            <Select
              value={formData.report_type}
              label="Report Type"
              onChange={(e) => handleChange('report_type', e.target.value)}
            >
              {reportTypes.map((type) => (
                <MenuItem key={type} value={type}>
                  {type.replace(/_/g, ' ').toUpperCase()}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel>Format</InputLabel>
            <Select
              value={formData.format}
              label="Format"
              onChange={(e) => handleChange('format', e.target.value)}
            >
              {reportFormats.map((format) => (
                <MenuItem key={format} value={format}>
                  {format.toUpperCase()}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}>
          {loading ? 'Generating...' : 'Generate Report'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
