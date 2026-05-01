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
  Chip,
} from '@mui/material'
import { Add as AddIcon } from '@mui/icons-material'
import { teamApi } from '@/services/teamApi'
import { useAuthStore } from '@/store/auth/authStore'
import type { Team, TeamCreate, TeamUpdate, TeamType } from '@/types/team'

interface TeamFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  team?: Team | null
}

const teamTypeOptions: TeamType[] = [
  'product',
  'engineering',
  'design',
  'data',
  'platform',
  'cross_functional',
]

const teamTypeLabels: Record<TeamType, string> = {
  product: 'Product',
  engineering: 'Engineering',
  design: 'Design',
  data: 'Data',
  platform: 'Platform',
  cross_functional: 'Cross-Functional',
}

export default function TeamFormDialog({
  open,
  onClose,
  onSuccess,
  team,
}: TeamFormDialogProps) {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'engineering' as TeamType,
  })
  const [focusAreas, setFocusAreas] = useState<string[]>([])
  const [newFocusArea, setNewFocusArea] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (team) {
      setFormData({
        name: team.name,
        description: team.description || '',
        type: team.type,
      })
      setFocusAreas(team.focus_areas || [])
    } else {
      setFormData({
        name: '',
        description: '',
        type: 'engineering',
      })
      setFocusAreas([])
    }
    setNewFocusArea('')
    setError(null)
  }, [team, open])

  const handleChange = (field: string) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }))
  }

  const handleAddFocusArea = () => {
    if (newFocusArea.trim() && !focusAreas.includes(newFocusArea.trim())) {
      setFocusAreas([...focusAreas, newFocusArea.trim()])
      setNewFocusArea('')
    }
  }

  const handleRemoveFocusArea = (area: string) => {
    setFocusAreas(focusAreas.filter((a) => a !== area))
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (team) {
        // Update existing team
        const updateData: TeamUpdate = {
          name: formData.name,
          description: formData.description || undefined,
          type: formData.type,
          focus_areas: focusAreas.length > 0 ? focusAreas : undefined,
        }
        await teamApi.updateTeam(team.id, updateData)
      } else {
        // Create new team
        const createData: TeamCreate = {
          name: formData.name,
          description: formData.description || undefined,
          type: formData.type,
          focus_areas: focusAreas.length > 0 ? focusAreas : undefined,
        }
        await teamApi.createTeam(createData)
      }

      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to save team')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{team ? 'Edit Team' : 'Create Team'}</DialogTitle>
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
                label="Team Name"
                value={formData.name}
                onChange={handleChange('name')}
                disabled={loading}
                helperText="A clear, descriptive name for the team"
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
                helperText="What is the team's mission and purpose?"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                select
                required
                label="Team Type"
                value={formData.type}
                onChange={handleChange('type')}
                disabled={loading}
              >
                {teamTypeOptions.map((type) => (
                  <MenuItem key={type} value={type}>
                    {teamTypeLabels[type]}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom sx={{ mt: 1 }}>
                Focus Areas
              </Typography>
              <Box display="flex" gap={1} mb={1}>
                <TextField
                  size="small"
                  fullWidth
                  label="Add focus area"
                  value={newFocusArea}
                  onChange={(e) => setNewFocusArea(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddFocusArea()
                    }
                  }}
                  disabled={loading}
                  placeholder="e.g., E-commerce, Mobile Apps, Data Platform"
                />
                <Button
                  variant="outlined"
                  onClick={handleAddFocusArea}
                  disabled={loading || !newFocusArea.trim()}
                  startIcon={<AddIcon />}
                >
                  Add
                </Button>
              </Box>
              {focusAreas.length > 0 && (
                <Box display="flex" gap={0.5} flexWrap="wrap">
                  {focusAreas.map((area, index) => (
                    <Chip
                      key={index}
                      label={area}
                      onDelete={() => handleRemoveFocusArea(area)}
                      size="small"
                    />
                  ))}
                </Box>
              )}
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                  Example: "Mobile Engineering Team"
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  • Type: Engineering
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block">
                  • Focus: iOS App, Android App, Mobile SDK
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
            {loading ? 'Saving...' : team ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
