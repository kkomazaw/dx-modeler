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
  Slider,
} from '@mui/material'
import { Add as AddIcon } from '@mui/icons-material'
import { memberApi } from '@/services/teamApi'
import type { Member, MemberCreate, MemberUpdate, MemberRole } from '@/types/team'

interface MemberFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  teamId: string
  member?: Member | null
}

const roleOptions: MemberRole[] = [
  'product_manager',
  'engineering_manager',
  'tech_lead',
  'software_engineer',
  'designer',
  'data_scientist',
  'data_engineer',
  'qa_engineer',
  'devops_engineer',
  'business_analyst',
  'scrum_master',
]

const roleLabels: Record<MemberRole, string> = {
  product_manager: 'Product Manager',
  engineering_manager: 'Engineering Manager',
  tech_lead: 'Tech Lead',
  software_engineer: 'Software Engineer',
  designer: 'Designer',
  data_scientist: 'Data Scientist',
  data_engineer: 'Data Engineer',
  qa_engineer: 'QA Engineer',
  devops_engineer: 'DevOps Engineer',
  business_analyst: 'Business Analyst',
  scrum_master: 'Scrum Master',
}

export default function MemberFormDialog({
  open,
  onClose,
  onSuccess,
  teamId,
  member,
}: MemberFormDialogProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'software_engineer' as MemberRole,
    capacity: 100,
    avatar_url: '',
  })
  const [skills, setSkills] = useState<string[]>([])
  const [newSkill, setNewSkill] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (member) {
      setFormData({
        name: member.name,
        email: member.email,
        role: member.role,
        capacity: member.capacity || 100,
        avatar_url: member.avatar_url || '',
      })
      setSkills(member.skills || [])
    } else {
      setFormData({
        name: '',
        email: '',
        role: 'software_engineer',
        capacity: 100,
        avatar_url: '',
      })
      setSkills([])
    }
    setNewSkill('')
    setError(null)
  }, [member, open])

  const handleChange = (field: string) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }))
  }

  const handleCapacityChange = (_event: Event, newValue: number | number[]) => {
    setFormData((prev) => ({
      ...prev,
      capacity: newValue as number,
    }))
  }

  const handleAddSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()])
      setNewSkill('')
    }
  }

  const handleRemoveSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill))
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (member) {
        // Update existing member
        const updateData: MemberUpdate = {
          name: formData.name,
          email: formData.email,
          role: formData.role,
          skills: skills.length > 0 ? skills : undefined,
          capacity: formData.capacity,
          avatar_url: formData.avatar_url || undefined,
        }
        await memberApi.updateMember(member.id, updateData)
      } else {
        // Create new member
        const createData: MemberCreate = {
          name: formData.name,
          email: formData.email,
          role: formData.role,
          skills: skills.length > 0 ? skills : undefined,
          capacity: formData.capacity,
          avatar_url: formData.avatar_url || undefined,
        }
        await memberApi.createMember(teamId, createData)
      }

      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to save member')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>{member ? 'Edit Team Member' : 'Add Team Member'}</DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="Name"
                value={formData.name}
                onChange={handleChange('name')}
                disabled={loading}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                type="email"
                label="Email"
                value={formData.email}
                onChange={handleChange('email')}
                disabled={loading}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                required
                label="Role"
                value={formData.role}
                onChange={handleChange('role')}
                disabled={loading}
              >
                {roleOptions.map((role) => (
                  <MenuItem key={role} value={role}>
                    {roleLabels[role]}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Avatar URL"
                value={formData.avatar_url}
                onChange={handleChange('avatar_url')}
                disabled={loading}
                helperText="Optional profile image URL"
              />
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Capacity: {formData.capacity}%
              </Typography>
              <Slider
                value={formData.capacity}
                onChange={handleCapacityChange}
                min={0}
                max={100}
                step={10}
                marks
                valueLabelDisplay="auto"
                disabled={loading}
              />
              <Typography variant="caption" color="text.secondary">
                Available capacity for new work (100% = full time)
              </Typography>
            </Grid>

            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom sx={{ mt: 1 }}>
                Skills
              </Typography>
              <Box display="flex" gap={1} mb={1}>
                <TextField
                  size="small"
                  fullWidth
                  label="Add skill"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddSkill()
                    }
                  }}
                  disabled={loading}
                  placeholder="e.g., React, Python, UI Design"
                />
                <Button
                  variant="outlined"
                  onClick={handleAddSkill}
                  disabled={loading || !newSkill.trim()}
                  startIcon={<AddIcon />}
                >
                  Add
                </Button>
              </Box>
              {skills.length > 0 && (
                <Box display="flex" gap={0.5} flexWrap="wrap">
                  {skills.map((skill, index) => (
                    <Chip
                      key={index}
                      label={skill}
                      onDelete={() => handleRemoveSkill(skill)}
                      size="small"
                    />
                  ))}
                </Box>
              )}
            </Grid>

            <Grid item xs={12}>
              <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                  Example Team Member:
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  • Name: Sarah Chen, Role: Software Engineer
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block">
                  • Skills: React, TypeScript, Node.js
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block">
                  • Capacity: 80% (20% allocated to other work)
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
            {loading ? 'Saving...' : member ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
