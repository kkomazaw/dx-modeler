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
  Typography,
  Divider,
} from '@mui/material'
import { Add as AddIcon, Close as CloseIcon, Edit as EditIcon } from '@mui/icons-material'
import { decisionApi } from '@/services/decisionApi'
import type { Decision, DecisionCreate, DecisionUpdate, DecisionCategory, DecisionStatus, ImpactLevel, DecisionOption } from '@/types/decision'
import { useAuthStore } from '@/store/auth/authStore'
import DecisionOptionDialog from './DecisionOptionDialog'

interface DecisionFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  decision?: Decision | null
}

const decisionCategories: { value: DecisionCategory; label: string }[] = [
  { value: 'technical', label: 'Technical' },
  { value: 'architectural', label: 'Architectural' },
  { value: 'product', label: 'Product' },
  { value: 'process', label: 'Process' },
  { value: 'organizational', label: 'Organizational' },
  { value: 'strategic', label: 'Strategic' },
  { value: 'vendor', label: 'Vendor' },
  { value: 'security', label: 'Security' },
  { value: 'compliance', label: 'Compliance' },
  { value: 'other', label: 'Other' },
]

const decisionStatuses: { value: DecisionStatus; label: string }[] = [
  { value: 'proposed', label: 'Proposed' },
  { value: 'reviewing', label: 'Reviewing' },
  { value: 'decided', label: 'Decided' },
  { value: 'approved', label: 'Approved' },
  { value: 'superseded', label: 'Superseded' },
  { value: 'rejected', label: 'Rejected' },
]

const impactLevels: { value: ImpactLevel; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
]

export default function DecisionFormDialog({
  open,
  onClose,
  onSuccess,
  decision,
}: DecisionFormDialogProps) {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [formData, setFormData] = useState<DecisionCreate & { superseded_by?: string }>({
    title: '',
    context: '',
    category: 'technical',
    status: 'proposed',
    impact_level: 'medium',
    decision_maker: '',
    stakeholders: [],
    options_considered: [],
    selected_option: '',
    rationale: '',
    consequences: [],
    alternatives_rejected: '',
    decision_date: '',
    review_date: '',
    tags: [],
    references: [],
  })

  const [stakeholders, setStakeholders] = useState<string[]>([])
  const [newStakeholder, setNewStakeholder] = useState('')

  const [consequences, setConsequences] = useState<string[]>([])
  const [newConsequence, setNewConsequence] = useState('')

  const [tags, setTags] = useState<string[]>([])
  const [newTag, setNewTag] = useState('')

  const [references, setReferences] = useState<string[]>([])
  const [newReference, setNewReference] = useState('')

  const [options, setOptions] = useState<DecisionOption[]>([])
  const [optionDialogOpen, setOptionDialogOpen] = useState(false)
  const [editingOption, setEditingOption] = useState<DecisionOption | null>(null)
  const [editingOptionIndex, setEditingOptionIndex] = useState<number | null>(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (decision) {
      setFormData({
        title: decision.title,
        context: decision.context,
        category: decision.category,
        status: decision.status,
        impact_level: decision.impact_level,
        decision_maker: decision.decision_maker || '',
        stakeholders: decision.stakeholders || [],
        options_considered: decision.options_considered || [],
        selected_option: decision.selected_option || '',
        rationale: decision.rationale || '',
        consequences: decision.consequences || [],
        alternatives_rejected: decision.alternatives_rejected || '',
        decision_date: decision.decision_date ? decision.decision_date.split('T')[0] : '',
        review_date: decision.review_date ? decision.review_date.split('T')[0] : '',
        superseded_by: decision.superseded_by || '',
        tags: decision.tags || [],
        references: decision.references || [],
      })
      setStakeholders(decision.stakeholders || [])
      setConsequences(decision.consequences || [])
      setTags(decision.tags || [])
      setReferences(decision.references || [])
      setOptions(decision.options_considered || [])
    } else {
      setFormData({
        title: '',
        context: '',
        category: 'technical',
        status: 'proposed',
        impact_level: 'medium',
        decision_maker: '',
        stakeholders: [],
        options_considered: [],
        selected_option: '',
        rationale: '',
        consequences: [],
        alternatives_rejected: '',
        decision_date: '',
        review_date: '',
        tags: [],
        references: [],
      })
      setStakeholders([])
      setConsequences([])
      setTags([])
      setReferences([])
      setOptions([])
    }
    setNewStakeholder('')
    setNewConsequence('')
    setNewTag('')
    setNewReference('')
    setError(null)
  }, [decision, open])

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleAddStakeholder = () => {
    if (newStakeholder.trim() && !stakeholders.includes(newStakeholder.trim())) {
      const updated = [...stakeholders, newStakeholder.trim()]
      setStakeholders(updated)
      setFormData((prev) => ({ ...prev, stakeholders: updated }))
      setNewStakeholder('')
    }
  }

  const handleRemoveStakeholder = (item: string) => {
    const updated = stakeholders.filter((s) => s !== item)
    setStakeholders(updated)
    setFormData((prev) => ({ ...prev, stakeholders: updated }))
  }

  const handleAddConsequence = () => {
    if (newConsequence.trim() && !consequences.includes(newConsequence.trim())) {
      const updated = [...consequences, newConsequence.trim()]
      setConsequences(updated)
      setFormData((prev) => ({ ...prev, consequences: updated }))
      setNewConsequence('')
    }
  }

  const handleRemoveConsequence = (item: string) => {
    const updated = consequences.filter((c) => c !== item)
    setConsequences(updated)
    setFormData((prev) => ({ ...prev, consequences: updated }))
  }

  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      const updated = [...tags, newTag.trim()]
      setTags(updated)
      setFormData((prev) => ({ ...prev, tags: updated }))
      setNewTag('')
    }
  }

  const handleRemoveTag = (item: string) => {
    const updated = tags.filter((t) => t !== item)
    setTags(updated)
    setFormData((prev) => ({ ...prev, tags: updated }))
  }

  const handleAddReference = () => {
    if (newReference.trim() && !references.includes(newReference.trim())) {
      const updated = [...references, newReference.trim()]
      setReferences(updated)
      setFormData((prev) => ({ ...prev, references: updated }))
      setNewReference('')
    }
  }

  const handleRemoveReference = (item: string) => {
    const updated = references.filter((r) => r !== item)
    setReferences(updated)
    setFormData((prev) => ({ ...prev, references: updated }))
  }

  const handleAddOption = () => {
    setEditingOption(null)
    setEditingOptionIndex(null)
    setOptionDialogOpen(true)
  }

  const handleEditOption = (option: DecisionOption, index: number) => {
    setEditingOption(option)
    setEditingOptionIndex(index)
    setOptionDialogOpen(true)
  }

  const handleSaveOption = (option: DecisionOption) => {
    let updated: DecisionOption[]
    if (editingOptionIndex !== null) {
      updated = [...options]
      updated[editingOptionIndex] = option
    } else {
      updated = [...options, option]
    }
    setOptions(updated)
    setFormData((prev) => ({ ...prev, options_considered: updated }))
    setOptionDialogOpen(false)
    setEditingOption(null)
    setEditingOptionIndex(null)
  }

  const handleRemoveOption = (index: number) => {
    const updated = options.filter((_, i) => i !== index)
    setOptions(updated)
    setFormData((prev) => ({ ...prev, options_considered: updated }))
  }

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      setError('Title is required')
      return
    }

    if (!formData.context.trim()) {
      setError('Context is required')
      return
    }

    try {
      setLoading(true)
      setError(null)

      const payload: any = {
        title: formData.title.trim(),
        context: formData.context.trim(),
        category: formData.category,
        status: formData.status,
        impact_level: formData.impact_level,
        decision_maker: formData.decision_maker?.trim() || undefined,
        stakeholders: stakeholders.length > 0 ? stakeholders : undefined,
        options_considered: options.length > 0 ? options : undefined,
        selected_option: formData.selected_option?.trim() || undefined,
        rationale: formData.rationale?.trim() || undefined,
        consequences: consequences.length > 0 ? consequences : undefined,
        alternatives_rejected: formData.alternatives_rejected?.trim() || undefined,
        decision_date: formData.decision_date || undefined,
        review_date: formData.review_date || undefined,
        tags: tags.length > 0 ? tags : undefined,
        references: references.length > 0 ? references : undefined,
      }

      if (decision) {
        payload.superseded_by = formData.superseded_by?.trim() || undefined
        await decisionApi.updateDecision(decision.id, payload as DecisionUpdate)
      } else {
        await decisionApi.createDecision(payload as DecisionCreate)
      }

      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Failed to save decision')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
        <DialogTitle>{decision ? 'Edit Decision' : 'New Decision'}</DialogTitle>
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
                placeholder="Brief description of the decision"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Context"
                value={formData.context}
                onChange={(e) => handleChange('context', e.target.value)}
                multiline
                rows={4}
                required
                placeholder="Background and circumstances leading to this decision"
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
                {decisionCategories.map((cat) => (
                  <MenuItem key={cat.value} value={cat.value}>
                    {cat.label}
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
                {decisionStatuses.map((status) => (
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
                label="Impact Level"
                value={formData.impact_level}
                onChange={(e) => handleChange('impact_level', e.target.value)}
                required
              >
                {impactLevels.map((level) => (
                  <MenuItem key={level.value} value={level.value}>
                    {level.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <Divider sx={{ my: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  Options Considered
                </Typography>
              </Divider>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <Button
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={handleAddOption}
                  variant="outlined"
                >
                  Add Option
                </Button>
              </Box>
              {options.length > 0 && (
                <Box display="flex" flexDirection="column" gap={1}>
                  {options.map((option, index) => (
                    <Box
                      key={index}
                      display="flex"
                      alignItems="center"
                      gap={1}
                      p={1}
                      border={1}
                      borderColor="divider"
                      borderRadius={1}
                    >
                      <Box flexGrow={1}>
                        <Typography variant="body2" fontWeight="bold">
                          {option.title}
                        </Typography>
                        {option.description && (
                          <Typography variant="caption" color="text.secondary">
                            {option.description}
                          </Typography>
                        )}
                      </Box>
                      <IconButton size="small" onClick={() => handleEditOption(option, index)}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => handleRemoveOption(index)}>
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  ))}
                </Box>
              )}
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Selected Option"
                value={formData.selected_option}
                onChange={(e) => handleChange('selected_option', e.target.value)}
                placeholder="Which option was selected"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Rationale"
                value={formData.rationale}
                onChange={(e) => handleChange('rationale', e.target.value)}
                multiline
                rows={3}
                placeholder="Why this decision was made"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Add Consequence"
                value={newConsequence}
                onChange={(e) => setNewConsequence(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddConsequence()
                  }
                }}
                placeholder="Expected impacts and consequences"
                InputProps={{
                  endAdornment: (
                    <IconButton onClick={handleAddConsequence} size="small" disabled={!newConsequence.trim()}>
                      <AddIcon />
                    </IconButton>
                  ),
                }}
              />
              {consequences.length > 0 && (
                <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                  {consequences.map((item, index) => (
                    <Chip
                      key={index}
                      label={item}
                      onDelete={() => handleRemoveConsequence(item)}
                      deleteIcon={<CloseIcon />}
                      size="small"
                      color="info"
                      variant="outlined"
                    />
                  ))}
                </Box>
              )}
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Alternatives Rejected"
                value={formData.alternatives_rejected}
                onChange={(e) => handleChange('alternatives_rejected', e.target.value)}
                multiline
                rows={2}
                placeholder="Why other alternatives were not chosen"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Decision Maker"
                value={formData.decision_maker}
                onChange={(e) => handleChange('decision_maker', e.target.value)}
                placeholder="Who made this decision"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Add Stakeholder"
                value={newStakeholder}
                onChange={(e) => setNewStakeholder(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddStakeholder()
                  }
                }}
                InputProps={{
                  endAdornment: (
                    <IconButton onClick={handleAddStakeholder} size="small" disabled={!newStakeholder.trim()}>
                      <AddIcon />
                    </IconButton>
                  ),
                }}
              />
              {stakeholders.length > 0 && (
                <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                  {stakeholders.map((item, index) => (
                    <Chip
                      key={index}
                      label={item}
                      onDelete={() => handleRemoveStakeholder(item)}
                      deleteIcon={<CloseIcon />}
                      size="small"
                    />
                  ))}
                </Box>
              )}
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Decision Date"
                type="date"
                value={formData.decision_date}
                onChange={(e) => handleChange('decision_date', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Review Date"
                type="date"
                value={formData.review_date}
                onChange={(e) => handleChange('review_date', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            {decision && (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Superseded By"
                  value={formData.superseded_by}
                  onChange={(e) => handleChange('superseded_by', e.target.value)}
                  placeholder="ID of decision that supersedes this one"
                />
              </Grid>
            )}

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Add Tag"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddTag()
                  }
                }}
                InputProps={{
                  endAdornment: (
                    <IconButton onClick={handleAddTag} size="small" disabled={!newTag.trim()}>
                      <AddIcon />
                    </IconButton>
                  ),
                }}
              />
              {tags.length > 0 && (
                <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                  {tags.map((item, index) => (
                    <Chip
                      key={index}
                      label={item}
                      onDelete={() => handleRemoveTag(item)}
                      deleteIcon={<CloseIcon />}
                      size="small"
                    />
                  ))}
                </Box>
              )}
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Add Reference/Link"
                value={newReference}
                onChange={(e) => setNewReference(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddReference()
                  }
                }}
                placeholder="URLs to related documentation, discussions, etc."
                InputProps={{
                  endAdornment: (
                    <IconButton onClick={handleAddReference} size="small" disabled={!newReference.trim()}>
                      <AddIcon />
                    </IconButton>
                  ),
                }}
              />
              {references.length > 0 && (
                <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                  {references.map((item, index) => (
                    <Chip
                      key={index}
                      label={item.length > 40 ? `${item.substring(0, 40)}...` : item}
                      onDelete={() => handleRemoveReference(item)}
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
            {loading ? 'Saving...' : decision ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      <DecisionOptionDialog
        open={optionDialogOpen}
        onClose={() => {
          setOptionDialogOpen(false)
          setEditingOption(null)
          setEditingOptionIndex(null)
        }}
        onSave={handleSaveOption}
        option={editingOption}
      />
    </>
  )
}
