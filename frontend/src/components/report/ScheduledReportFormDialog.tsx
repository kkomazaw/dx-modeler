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
  Chip,
  Typography,
} from '@mui/material'
import { scheduledReportApi, reportTemplateApi } from '@/services/reportApi'
import type {
  ScheduledReport,
  ScheduledReportCreate,
  ScheduledReportUpdate,
  ReportTemplate,
  ReportFrequency,
  ReportFormat,
} from '@/types/report'
import { useAuthStore } from '@/store/auth/authStore'

interface ScheduledReportFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  scheduledReport?: ScheduledReport | null
}

const reportFrequencies: ReportFrequency[] = [
  'daily',
  'weekly',
  'biweekly',
  'monthly',
  'quarterly',
  'annual',
]

const reportFormats: ReportFormat[] = ['pdf', 'excel', 'csv', 'json', 'html']

export default function ScheduledReportFormDialog({
  open,
  onClose,
  onSuccess,
  scheduledReport,
}: ScheduledReportFormDialogProps) {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [templates, setTemplates] = useState<ReportTemplate[]>([])
  const [formData, setFormData] = useState<Partial<ScheduledReportCreate & ScheduledReportUpdate>>({
    template_id: '',
    name: '',
    description: '',
    frequency: 'weekly',
    format: 'pdf',
    recipients: [],
    is_active: true,
  })

  const [recipients, setRecipients] = useState<string[]>([])
  const [newRecipient, setNewRecipient] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open && organizationId) {
      loadTemplates()
    }
  }, [open, organizationId])

  useEffect(() => {
    if (scheduledReport) {
      setFormData({
        template_id: scheduledReport.template_id,
        name: scheduledReport.name,
        description: scheduledReport.description || '',
        frequency: scheduledReport.frequency,
        format: scheduledReport.format,
        recipients: scheduledReport.recipients || [],
        is_active: scheduledReport.is_active,
      })
      setRecipients(scheduledReport.recipients || [])
    } else {
      setFormData({
        template_id: '',
        name: '',
        description: '',
        frequency: 'weekly',
        format: 'pdf',
        recipients: [],
        is_active: true,
      })
      setRecipients([])
    }
    setNewRecipient('')
    setError(null)
  }, [scheduledReport, open])

  const loadTemplates = async () => {
    try {
      const response = await reportTemplateApi.listTemplates({ organization_id: organizationId })
      setTemplates(response.templates)
    } catch (err: any) {
      console.error('Failed to load templates:', err)
    }
  }

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleAddRecipient = () => {
    if (newRecipient.trim() && !recipients.includes(newRecipient.trim())) {
      const updatedRecipients = [...recipients, newRecipient.trim()]
      setRecipients(updatedRecipients)
      setFormData((prev) => ({ ...prev, recipients: updatedRecipients }))
      setNewRecipient('')
    }
  }

  const handleRemoveRecipient = (recipientToRemove: string) => {
    const updatedRecipients = recipients.filter((r) => r !== recipientToRemove)
    setRecipients(updatedRecipients)
    setFormData((prev) => ({ ...prev, recipients: updatedRecipients }))
  }

  const handleSubmit = async () => {
    try {
      setLoading(true)
      setError(null)

      if (!formData.name?.trim()) {
        throw new Error('Name is required')
      }

      if (!formData.template_id) {
        throw new Error('Template is required')
      }

      if (!formData.frequency) {
        throw new Error('Frequency is required')
      }

      if (scheduledReport) {
        // Update existing scheduled report
        const updateData: ScheduledReportUpdate = {}
        if (formData.name) updateData.name = formData.name
        if (formData.description !== undefined) updateData.description = formData.description
        if (formData.frequency) updateData.frequency = formData.frequency as ReportFrequency
        if (formData.format) updateData.format = formData.format as ReportFormat
        if (formData.recipients) updateData.recipients = formData.recipients
        if (formData.is_active !== undefined) updateData.is_active = formData.is_active

        await scheduledReportApi.updateScheduledReport(scheduledReport.id, updateData)
      } else {
        // Create new scheduled report
        const createData: ScheduledReportCreate = {
          template_id: formData.template_id,
          name: formData.name,
          description: formData.description,
          frequency: formData.frequency as ReportFrequency,
          format: formData.format as ReportFormat,
          recipients: formData.recipients || [],
          is_active: formData.is_active,
        }

        await scheduledReportApi.createScheduledReport(createData)
      }

      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Failed to save scheduled report')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {scheduledReport ? 'Edit Scheduled Report' : 'Create Scheduled Report'}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}

          <FormControl fullWidth>
            <InputLabel>Template</InputLabel>
            <Select
              value={formData.template_id}
              label="Template"
              onChange={(e) => handleChange('template_id', e.target.value)}
              disabled={!!scheduledReport}
            >
              {templates.map((template) => (
                <MenuItem key={template.id} value={template.id}>
                  {template.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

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
            <InputLabel>Frequency</InputLabel>
            <Select
              value={formData.frequency}
              label="Frequency"
              onChange={(e) => handleChange('frequency', e.target.value)}
            >
              {reportFrequencies.map((frequency) => (
                <MenuItem key={frequency} value={frequency}>
                  {frequency.toUpperCase()}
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

          {/* Recipients */}
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Recipients (Email)
            </Typography>
            <Box display="flex" gap={1} mb={1}>
              <TextField
                size="small"
                value={newRecipient}
                onChange={(e) => setNewRecipient(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddRecipient()
                  }
                }}
                placeholder="Add email address"
                fullWidth
                type="email"
              />
              <Button variant="outlined" onClick={handleAddRecipient}>
                Add
              </Button>
            </Box>
            <Box display="flex" gap={0.5} flexWrap="wrap">
              {recipients.map((recipient) => (
                <Chip
                  key={recipient}
                  label={recipient}
                  onDelete={() => handleRemoveRecipient(recipient)}
                  size="small"
                />
              ))}
            </Box>
          </Box>

          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>
            <Select
              value={formData.is_active ? 'active' : 'inactive'}
              label="Status"
              onChange={(e) => handleChange('is_active', e.target.value === 'active')}
            >
              <MenuItem value="active">Active</MenuItem>
              <MenuItem value="inactive">Inactive</MenuItem>
            </Select>
          </FormControl>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}>
          {loading ? 'Saving...' : scheduledReport ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
