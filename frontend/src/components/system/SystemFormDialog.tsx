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
  Chip,
  Typography,
  IconButton,
} from '@mui/material'
import { Add as AddIcon, Close as CloseIcon } from '@mui/icons-material'
import { systemApi } from '@/services/systemApi'
import { useAuthStore } from '@/store/auth/authStore'
import type { System, SystemCreate, SystemUpdate, SystemStatus, SystemType, SystemHealthStatus } from '@/types/system'

interface SystemFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  system?: System | null
}

const typeOptions: SystemType[] = [
  'web_application',
  'mobile_application',
  'api',
  'database',
  'infrastructure',
  'analytics',
  'other',
]

const statusOptions: SystemStatus[] = [
  'active',
  'planned',
  'deprecated',
  'retired',
]

const healthOptions: SystemHealthStatus[] = [
  'healthy',
  'warning',
  'critical',
  'unknown',
]

export default function SystemFormDialog({
  open,
  onClose,
  onSuccess,
  system,
}: SystemFormDialogProps) {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'web_application' as SystemType,
    status: 'planned' as SystemStatus,
    health_status: 'unknown' as SystemHealthStatus,
    owner: '',
    url: '',
    repository_url: '',
    documentation_url: '',
  })
  const [techStack, setTechStack] = useState<string[]>([])
  const [dependencies, setDependencies] = useState<string[]>([])
  const [newTech, setNewTech] = useState('')
  const [newDependency, setNewDependency] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (system) {
      setFormData({
        name: system.name,
        description: system.description || '',
        type: system.type,
        status: system.status,
        health_status: system.health_status,
        owner: system.owner || '',
        url: system.url || '',
        repository_url: system.repository_url || '',
        documentation_url: system.documentation_url || '',
      })
      setTechStack(system.tech_stack || [])
      setDependencies(system.dependencies || [])
    } else {
      setFormData({
        name: '',
        description: '',
        type: 'web_application',
        status: 'planned',
        health_status: 'unknown',
        owner: '',
        url: '',
        repository_url: '',
        documentation_url: '',
      })
      setTechStack([])
      setDependencies([])
    }
    setNewTech('')
    setNewDependency('')
    setError(null)
  }, [system, open])

  const handleChange = (field: string) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }))
  }

  const handleAddTech = () => {
    if (newTech.trim() && !techStack.includes(newTech.trim())) {
      setTechStack([...techStack, newTech.trim()])
      setNewTech('')
    }
  }

  const handleRemoveTech = (tech: string) => {
    setTechStack(techStack.filter((t) => t !== tech))
  }

  const handleAddDependency = () => {
    if (newDependency.trim() && !dependencies.includes(newDependency.trim())) {
      setDependencies([...dependencies, newDependency.trim()])
      setNewDependency('')
    }
  }

  const handleRemoveDependency = (dep: string) => {
    setDependencies(dependencies.filter((d) => d !== dep))
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (system) {
        // Update existing system
        const updateData: SystemUpdate = {
          name: formData.name,
          description: formData.description || undefined,
          type: formData.type,
          status: formData.status,
          health_status: formData.health_status,
          owner: formData.owner || undefined,
          tech_stack: techStack.length > 0 ? techStack : undefined,
          dependencies: dependencies.length > 0 ? dependencies : undefined,
          url: formData.url || undefined,
          repository_url: formData.repository_url || undefined,
          documentation_url: formData.documentation_url || undefined,
        }
        await systemApi.updateSystem(system.id, updateData)
      } else {
        // Create new system
        const createData: SystemCreate = {
          name: formData.name,
          description: formData.description || undefined,
          type: formData.type,
          status: formData.status,
          health_status: formData.health_status,
          owner: formData.owner || undefined,
          tech_stack: techStack.length > 0 ? techStack : undefined,
          dependencies: dependencies.length > 0 ? dependencies : undefined,
          url: formData.url || undefined,
          repository_url: formData.repository_url || undefined,
          documentation_url: formData.documentation_url || undefined,
        }
        await systemApi.createSystem(createData)
      }

      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to save system')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{system ? 'Edit System' : 'Create System'}</DialogTitle>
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
                label="System Name"
                value={formData.name}
                onChange={handleChange('name')}
                disabled={loading}
                helperText="The name of your system or application"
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
                helperText="What does this system do?"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                required
                label="Type"
                value={formData.type}
                onChange={handleChange('type')}
                disabled={loading}
              >
                {typeOptions.map((type) => (
                  <MenuItem key={type} value={type}>
                    {type.replace('_', ' ')}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Owner"
                value={formData.owner}
                onChange={handleChange('owner')}
                disabled={loading}
                helperText="System owner or team"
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
                    {status}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                required
                label="Health Status"
                value={formData.health_status}
                onChange={handleChange('health_status')}
                disabled={loading}
              >
                {healthOptions.map((health) => (
                  <MenuItem key={health} value={health}>
                    {health}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom sx={{ mt: 1 }}>
                Technology Stack
              </Typography>
              <Box display="flex" gap={1} mb={1}>
                <TextField
                  size="small"
                  fullWidth
                  label="Add technology"
                  value={newTech}
                  onChange={(e) => setNewTech(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddTech()
                    }
                  }}
                  disabled={loading}
                  placeholder="e.g., React, Node.js, PostgreSQL"
                />
                <Button
                  variant="outlined"
                  onClick={handleAddTech}
                  disabled={loading || !newTech.trim()}
                  startIcon={<AddIcon />}
                >
                  Add
                </Button>
              </Box>
              {techStack.length > 0 && (
                <Box display="flex" gap={0.5} flexWrap="wrap">
                  {techStack.map((tech, index) => (
                    <Chip
                      key={index}
                      label={tech}
                      onDelete={() => handleRemoveTech(tech)}
                      size="small"
                    />
                  ))}
                </Box>
              )}
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom sx={{ mt: 1 }}>
                Dependencies
              </Typography>
              <Box display="flex" gap={1} mb={1}>
                <TextField
                  size="small"
                  fullWidth
                  label="Add dependency"
                  value={newDependency}
                  onChange={(e) => setNewDependency(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddDependency()
                    }
                  }}
                  disabled={loading}
                  placeholder="e.g., Payment Gateway API, Auth Service"
                />
                <Button
                  variant="outlined"
                  onClick={handleAddDependency}
                  disabled={loading || !newDependency.trim()}
                  startIcon={<AddIcon />}
                >
                  Add
                </Button>
              </Box>
              {dependencies.length > 0 && (
                <Box display="flex" gap={0.5} flexWrap="wrap">
                  {dependencies.map((dep, index) => (
                    <Chip
                      key={index}
                      label={dep}
                      onDelete={() => handleRemoveDependency(dep)}
                      size="small"
                    />
                  ))}
                </Box>
              )}
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom sx={{ mt: 1 }}>
                Links
              </Typography>
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Application URL"
                value={formData.url}
                onChange={handleChange('url')}
                disabled={loading}
                placeholder="https://app.example.com"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Repository URL"
                value={formData.repository_url}
                onChange={handleChange('repository_url')}
                disabled={loading}
                placeholder="https://github.com/org/repo"
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Documentation URL"
                value={formData.documentation_url}
                onChange={handleChange('documentation_url')}
                disabled={loading}
                placeholder="https://docs.example.com"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Saving...' : system ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
