import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  Alert,
  Chip,
  Box,
  IconButton,
  Typography,
  Divider,
} from '@mui/material'
import { Add as AddIcon, Close as CloseIcon } from '@mui/icons-material'
import type { DecisionOption } from '@/types/decision'

interface DecisionOptionDialogProps {
  open: boolean
  onClose: () => void
  onSave: (option: DecisionOption) => void
  option?: DecisionOption | null
}

export default function DecisionOptionDialog({
  open,
  onClose,
  onSave,
  option,
}: DecisionOptionDialogProps) {
  const [formData, setFormData] = useState<DecisionOption>({
    title: '',
    description: '',
    pros: [],
    cons: [],
    cost_estimate: '',
    effort_estimate: '',
  })

  const [pros, setPros] = useState<string[]>([])
  const [newPro, setNewPro] = useState('')

  const [cons, setCons] = useState<string[]>([])
  const [newCon, setNewCon] = useState('')

  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (option) {
      setFormData({
        title: option.title,
        description: option.description || '',
        pros: option.pros || [],
        cons: option.cons || [],
        cost_estimate: option.cost_estimate || '',
        effort_estimate: option.effort_estimate || '',
      })
      setPros(option.pros || [])
      setCons(option.cons || [])
    } else {
      setFormData({
        title: '',
        description: '',
        pros: [],
        cons: [],
        cost_estimate: '',
        effort_estimate: '',
      })
      setPros([])
      setCons([])
    }
    setNewPro('')
    setNewCon('')
    setError(null)
  }, [option, open])

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleAddPro = () => {
    if (newPro.trim() && !pros.includes(newPro.trim())) {
      const updated = [...pros, newPro.trim()]
      setPros(updated)
      setFormData((prev) => ({ ...prev, pros: updated }))
      setNewPro('')
    }
  }

  const handleRemovePro = (item: string) => {
    const updated = pros.filter((p) => p !== item)
    setPros(updated)
    setFormData((prev) => ({ ...prev, pros: updated }))
  }

  const handleAddCon = () => {
    if (newCon.trim() && !cons.includes(newCon.trim())) {
      const updated = [...cons, newCon.trim()]
      setCons(updated)
      setFormData((prev) => ({ ...prev, cons: updated }))
      setNewCon('')
    }
  }

  const handleRemoveCon = (item: string) => {
    const updated = cons.filter((c) => c !== item)
    setCons(updated)
    setFormData((prev) => ({ ...prev, cons: updated }))
  }

  const handleSubmit = () => {
    if (!formData.title.trim()) {
      setError('Title is required')
      return
    }

    onSave({
      ...formData,
      title: formData.title.trim(),
      description: formData.description?.trim() || undefined,
      pros: pros.length > 0 ? pros : undefined,
      cons: cons.length > 0 ? cons : undefined,
      cost_estimate: formData.cost_estimate?.trim() || undefined,
      effort_estimate: formData.effort_estimate?.trim() || undefined,
    })
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>{option ? 'Edit Option' : 'Add Option'}</DialogTitle>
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
              label="Option Title"
              value={formData.title}
              onChange={(e) => handleChange('title', e.target.value)}
              required
              placeholder="Brief name for this option"
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Description"
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              multiline
              rows={2}
              placeholder="Detailed description of this option"
            />
          </Grid>

          <Grid item xs={12}>
            <Divider sx={{ my: 1 }}>
              <Typography variant="caption" color="text.secondary">
                Pros & Cons
              </Typography>
            </Divider>
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Add Pro"
              value={newPro}
              onChange={(e) => setNewPro(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddPro()
                }
              }}
              placeholder="Advantages of this option"
              InputProps={{
                endAdornment: (
                  <IconButton onClick={handleAddPro} size="small" disabled={!newPro.trim()}>
                    <AddIcon />
                  </IconButton>
                ),
              }}
            />
            {pros.length > 0 && (
              <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                {pros.map((item, index) => (
                  <Chip
                    key={index}
                    label={item}
                    onDelete={() => handleRemovePro(item)}
                    deleteIcon={<CloseIcon />}
                    size="small"
                    color="success"
                    variant="outlined"
                  />
                ))}
              </Box>
            )}
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Add Con"
              value={newCon}
              onChange={(e) => setNewCon(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddCon()
                }
              }}
              placeholder="Disadvantages of this option"
              InputProps={{
                endAdornment: (
                  <IconButton onClick={handleAddCon} size="small" disabled={!newCon.trim()}>
                    <AddIcon />
                  </IconButton>
                ),
              }}
            />
            {cons.length > 0 && (
              <Box sx={{ mt: 1, display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                {cons.map((item, index) => (
                  <Chip
                    key={index}
                    label={item}
                    onDelete={() => handleRemoveCon(item)}
                    deleteIcon={<CloseIcon />}
                    size="small"
                    color="error"
                    variant="outlined"
                  />
                ))}
              </Box>
            )}
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Cost Estimate"
              value={formData.cost_estimate}
              onChange={(e) => handleChange('cost_estimate', e.target.value)}
              placeholder="e.g., $50k - $100k"
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Effort Estimate"
              value={formData.effort_estimate}
              onChange={(e) => handleChange('effort_estimate', e.target.value)}
              placeholder="e.g., 3-6 months"
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} variant="contained">
          {option ? 'Update' : 'Add'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
