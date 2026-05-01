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
  Slider,
  Typography,
} from '@mui/material'
import { Add as AddIcon, Close as CloseIcon } from '@mui/icons-material'
import { riskApi } from '@/services/issueApi'
import type { Risk, RiskCreate, RiskUpdate, RiskCategory, RiskLevel, RiskStatus } from '@/types/issue'
import { useAuthStore } from '@/store/auth/authStore'

interface RiskFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  risk?: Risk | null
}

const riskCategories: { value: RiskCategory; label: string }[] = [
  { value: 'technical', label: 'Technical' },
  { value: 'schedule', label: 'Schedule' },
  { value: 'resource', label: 'Resource' },
  { value: 'budget', label: 'Budget' },
  { value: 'scope', label: 'Scope' },
  { value: 'quality', label: 'Quality' },
  { value: 'security', label: 'Security' },
  { value: 'compliance', label: 'Compliance' },
  { value: 'market', label: 'Market' },
  { value: 'other', label: 'Other' },
]

const riskLevels: { value: RiskLevel; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
]

const riskStatuses: { value: RiskStatus; label: string }[] = [
  { value: 'identified', label: 'Identified' },
  { value: 'assessing', label: 'Assessing' },
  { value: 'mitigating', label: 'Mitigating' },
  { value: 'monitoring', label: 'Monitoring' },
  { value: 'occurred', label: 'Occurred' },
  { value: 'closed', label: 'Closed' },
]

export default function RiskFormDialog({
  open,
  onClose,
  onSuccess,
  risk,
}: RiskFormDialogProps) {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [formData, setFormData] = useState<RiskCreate>({
    title: '',
    description: '',
    category: 'technical',
    level: 'medium',
    status: 'identified',
    probability: 50,
    impact_score: 50,
    owner: '',
    identified_date: new Date().toISOString().split('T')[0],
    mitigation_plan: '',
    contingency_plan: '',
    triggers: [],
  })

  const [triggers, setTriggers] = useState<string[]>([])
  const [newTrigger, setNewTrigger] = useState('')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (risk) {
      setFormData({
        title: risk.title,
        description: risk.description,
        category: risk.category,
        level: risk.level,
        status: risk.status,
        probability: risk.probability ?? 50,
        impact_score: risk.impact_score ?? 50,
        owner: risk.owner || '',
        identified_date: risk.identified_date ? risk.identified_date.split('T')[0] : '',
        mitigation_plan: risk.mitigation_plan || '',
        contingency_plan: risk.contingency_plan || '',
        triggers: risk.triggers || [],
      })
      setTriggers(risk.triggers || [])
    } else {
      setFormData({
        title: '',
        description: '',
        category: 'technical',
        level: 'medium',
        status: 'identified',
        probability: 50,
        impact_score: 50,
        owner: '',
        identified_date: new Date().toISOString().split('T')[0],
        mitigation_plan: '',
        contingency_plan: '',
        triggers: [],
      })
      setTriggers([])
    }
    setNewTrigger('')
    setError(null)
  }, [risk, open])

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleAddTrigger = () => {
    if (newTrigger.trim() && !triggers.includes(newTrigger.trim())) {
      const updatedTriggers = [...triggers, newTrigger.trim()]
      setTriggers(updatedTriggers)
      setFormData((prev) => ({ ...prev, triggers: updatedTriggers }))
      setNewTrigger('')
    }
  }

  const handleRemoveTrigger = (triggerToRemove: string) => {
    const updatedTriggers = triggers.filter((trigger) => trigger !== triggerToRemove)
    setTriggers(updatedTriggers)
    setFormData((prev) => ({ ...prev, triggers: updatedTriggers }))
  }

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      setError('Title is required')
      return
    }

    if (!formData.description.trim()) {
      setError('Description is required')
      return
    }

    try {
      setLoading(true)
      setError(null)

      const payload: any = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        category: formData.category,
        level: formData.level,
        status: formData.status,
        probability: formData.probability,
        impact_score: formData.impact_score,
        owner: formData.owner?.trim() || undefined,
        identified_date: formData.identified_date || undefined,
        mitigation_plan: formData.mitigation_plan?.trim() || undefined,
        contingency_plan: formData.contingency_plan?.trim() || undefined,
        triggers: triggers.length > 0 ? triggers : undefined,
      }

      if (risk) {
        await riskApi.updateRisk(risk.id, payload as RiskUpdate)
      } else {
        await riskApi.createRisk(payload as RiskCreate)
      }

      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Failed to save risk')
    } finally {
      setLoading(false)
    }
  }

  const riskScore = ((formData.probability || 0) * (formData.impact_score || 0)) / 100

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>{risk ? 'Edit Risk' : 'New Risk'}</DialogTitle>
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
              label="Title"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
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
              required
            />
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              label="Category"
              value={formData.category}
              onChange={(e) => handleChange('category', e.target.value)}
              required
            >
              {riskCategories.map((category) => (
                <MenuItem key={category.value} value={category.value}>
                  {category.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              label="Risk Level"
              value={formData.level}
              onChange={(e) => handleChange('level', e.target.value)}
              required
            >
              {riskLevels.map((level) => (
                <MenuItem key={level.value} value={level.value}>
                  {level.label}
                </MenuItem>
              ))}
            </TextField>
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
              {riskStatuses.map((status) => (
                <MenuItem key={status.value} value={status.value}>
                  {status.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="body2" gutterBottom>
              Probability: {formData.probability}%
            </Typography>
            <Slider
              value={formData.probability || 0}
              onChange={(_, value) => handleChange('probability', value)}
              min={0}
              max={100}
              step={5}
              marks
              valueLabelDisplay="auto"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="body2" gutterBottom>
              Impact Score: {formData.impact_score}%
            </Typography>
            <Slider
              value={formData.impact_score || 0}
              onChange={(_, value) => handleChange('impact_score', value)}
              min={0}
              max={100}
              step={5}
              marks
              valueLabelDisplay="auto"
            />
          </Grid>

          <Grid item xs={12}>
            <Alert severity="info">
              Risk Score: {riskScore.toFixed(1)} (Probability × Impact / 100)
            </Alert>
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Owner"
              value={formData.owner}
              onChange={(e) => handleChange('owner', e.target.value)}
              placeholder="Who is managing this risk"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Identified Date"
              type="date"
              value={formData.identified_date}
              onChange={(e) => handleChange('identified_date', e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Mitigation Plan"
              value={formData.mitigation_plan}
              onChange={(e) => handleChange('mitigation_plan', e.target.value)}
              multiline
              rows={3}
              placeholder="Actions to reduce the likelihood or impact of this risk"
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Contingency Plan"
              value={formData.contingency_plan}
              onChange={(e) => handleChange('contingency_plan', e.target.value)}
              multiline
              rows={3}
              placeholder="Backup plan if this risk occurs"
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Add Trigger"
              value={newTrigger}
              onChange={(e) => setNewTrigger(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddTrigger()
                }
              }}
              placeholder="Early warning signs or conditions that may trigger this risk"
              InputProps={{
                endAdornment: (
                  <IconButton onClick={handleAddTrigger} size="small" disabled={!newTrigger.trim()}>
                    <AddIcon />
                  </IconButton>
                ),
              }}
            />
            {triggers.length > 0 && (
              <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                {triggers.map((trigger, index) => (
                  <Chip
                    key={index}
                    label={trigger}
                    onDelete={() => handleRemoveTrigger(trigger)}
                    deleteIcon={<CloseIcon />}
                    size="small"
                    color="warning"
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
          {loading ? 'Saving...' : risk ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
