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
import { dependencyApi } from '@/services/dependencyApi'
import type {
  Dependency,
  DependencyCreate,
  DependencyUpdate,
  EntityType,
  DependencyType,
  DependencyStatus,
} from '@/types/dependency'
import { useAuthStore } from '@/store/auth/authStore'

interface DependencyFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  dependency?: Dependency | null
}

const entityTypes: EntityType[] = [
  'initiative',
  'epic',
  'workstream',
  'user_story',
  'system',
  'decision',
]

const dependencyTypes: DependencyType[] = [
  'blocks',
  'blocked_by',
  'depends_on',
  'required_by',
  'relates_to',
]

const dependencyStatuses: DependencyStatus[] = [
  'active',
  'resolved',
  'broken',
  'obsolete',
]

export default function DependencyFormDialog({
  open,
  onClose,
  onSuccess,
  dependency,
}: DependencyFormDialogProps) {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [formData, setFormData] = useState<Partial<DependencyCreate & DependencyUpdate>>({
    source_entity_type: 'initiative',
    source_entity_id: '',
    target_entity_type: 'initiative',
    target_entity_id: '',
    dependency_type: 'depends_on',
    status: 'active',
    description: '',
    impact: '',
    resolution_notes: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (dependency) {
      setFormData({
        source_entity_type: dependency.source_entity_type,
        source_entity_id: dependency.source_entity_id,
        target_entity_type: dependency.target_entity_type,
        target_entity_id: dependency.target_entity_id,
        dependency_type: dependency.dependency_type,
        status: dependency.status,
        description: dependency.description || '',
        impact: dependency.impact || '',
        resolution_notes: dependency.resolution_notes || '',
      })
    } else {
      setFormData({
        source_entity_type: 'initiative',
        source_entity_id: '',
        target_entity_type: 'initiative',
        target_entity_id: '',
        dependency_type: 'depends_on',
        status: 'active',
        description: '',
        impact: '',
        resolution_notes: '',
      })
    }
    setError(null)
  }, [dependency, open])

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async () => {
    try {
      setLoading(true)
      setError(null)

      if (!formData.source_entity_type || !formData.source_entity_id) {
        throw new Error('Source entity type and ID are required')
      }

      if (!formData.target_entity_type || !formData.target_entity_id) {
        throw new Error('Target entity type and ID are required')
      }

      if (!formData.dependency_type) {
        throw new Error('Dependency type is required')
      }

      if (dependency) {
        // Update existing dependency
        const updateData: DependencyUpdate = {}
        if (formData.dependency_type) updateData.dependency_type = formData.dependency_type as DependencyType
        if (formData.status) updateData.status = formData.status as DependencyStatus
        if (formData.description !== undefined) updateData.description = formData.description
        if (formData.impact !== undefined) updateData.impact = formData.impact
        if (formData.resolution_notes !== undefined) updateData.resolution_notes = formData.resolution_notes

        await dependencyApi.updateDependency(dependency.id, updateData)
      } else {
        // Create new dependency
        const createData: DependencyCreate = {
          source_entity_type: formData.source_entity_type as EntityType,
          source_entity_id: formData.source_entity_id,
          target_entity_type: formData.target_entity_type as EntityType,
          target_entity_id: formData.target_entity_id,
          dependency_type: formData.dependency_type as DependencyType,
          status: formData.status as DependencyStatus,
          description: formData.description,
          impact: formData.impact,
        }

        await dependencyApi.createDependency(createData)
      }

      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Failed to save dependency')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {dependency ? 'Edit Dependency' : 'Create Dependency'}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {error && <Alert severity="error">{error}</Alert>}

          {/* Source Entity */}
          <Box>
            <FormControl fullWidth>
              <InputLabel>Source Entity Type</InputLabel>
              <Select
                value={formData.source_entity_type}
                label="Source Entity Type"
                onChange={(e) => handleChange('source_entity_type', e.target.value)}
                disabled={!!dependency}
              >
                {entityTypes.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type.replace('_', ' ').toUpperCase()}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <TextField
            label="Source Entity ID"
            value={formData.source_entity_id}
            onChange={(e) => handleChange('source_entity_id', e.target.value)}
            fullWidth
            required
            disabled={!!dependency}
            helperText="The ID of the entity that has the dependency"
          />

          {/* Target Entity */}
          <Box>
            <FormControl fullWidth>
              <InputLabel>Target Entity Type</InputLabel>
              <Select
                value={formData.target_entity_type}
                label="Target Entity Type"
                onChange={(e) => handleChange('target_entity_type', e.target.value)}
                disabled={!!dependency}
              >
                {entityTypes.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type.replace('_', ' ').toUpperCase()}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          <TextField
            label="Target Entity ID"
            value={formData.target_entity_id}
            onChange={(e) => handleChange('target_entity_id', e.target.value)}
            fullWidth
            required
            disabled={!!dependency}
            helperText="The ID of the entity being depended upon"
          />

          {/* Dependency Type */}
          <FormControl fullWidth>
            <InputLabel>Dependency Type</InputLabel>
            <Select
              value={formData.dependency_type}
              label="Dependency Type"
              onChange={(e) => handleChange('dependency_type', e.target.value)}
            >
              {dependencyTypes.map((type) => (
                <MenuItem key={type} value={type}>
                  {type.replace('_', ' ').toUpperCase()}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Status */}
          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>
            <Select
              value={formData.status}
              label="Status"
              onChange={(e) => handleChange('status', e.target.value)}
            >
              {dependencyStatuses.map((status) => (
                <MenuItem key={status} value={status}>
                  {status.replace('_', ' ').toUpperCase()}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Description */}
          <TextField
            label="Description"
            value={formData.description}
            onChange={(e) => handleChange('description', e.target.value)}
            multiline
            rows={3}
            fullWidth
            helperText="Describe the nature of this dependency"
          />

          {/* Impact */}
          <TextField
            label="Impact"
            value={formData.impact}
            onChange={(e) => handleChange('impact', e.target.value)}
            multiline
            rows={2}
            fullWidth
            helperText="What is the impact if this dependency is broken or delayed?"
          />

          {/* Resolution Notes - only show when editing */}
          {dependency && (
            <TextField
              label="Resolution Notes"
              value={formData.resolution_notes}
              onChange={(e) => handleChange('resolution_notes', e.target.value)}
              multiline
              rows={2}
              fullWidth
              helperText="Notes about how this dependency was resolved"
            />
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}>
          {loading ? 'Saving...' : dependency ? 'Update' : 'Create'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
