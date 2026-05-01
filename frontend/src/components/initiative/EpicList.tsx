import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  LinearProgress,
  IconButton,
  Menu,
  MenuItem,
  Grid,
  Alert,
} from '@mui/material'
import {
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  DragIndicator as DragIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material'
import { epicApi } from '@/services/initiativeApi'
import type { Epic, EpicStatus } from '@/types/initiative'

const statusColors: Record<EpicStatus, 'default' | 'info' | 'warning' | 'success' | 'error'> = {
  backlog: 'default',
  planned: 'info',
  in_progress: 'warning',
  done: 'success',
  cancelled: 'error',
}

interface EpicListProps {
  initiativeId: string
  epics: Epic[]
  onEpicsChange: () => void
  onEditEpic?: (epic: Epic) => void
}

export default function EpicList({ initiativeId, epics, onEpicsChange, onEditEpic }: EpicListProps) {
  const navigate = useNavigate()
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedEpic, setSelectedEpic] = useState<Epic | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, epic: Epic) => {
    event.stopPropagation()
    setAnchorEl(event.currentTarget)
    setSelectedEpic(epic)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedEpic(null)
  }

  const handleView = () => {
    if (selectedEpic) {
      navigate(`/epics/${selectedEpic.id}`)
    }
    handleMenuClose()
  }

  const handleEdit = () => {
    if (selectedEpic && onEditEpic) {
      onEditEpic(selectedEpic)
    }
    handleMenuClose()
  }

  const handleDelete = async () => {
    if (!selectedEpic) return

    if (window.confirm(`Delete epic "${selectedEpic.name}"?`)) {
      try {
        await epicApi.deleteEpic(selectedEpic.id)
        onEpicsChange()
      } catch (err: any) {
        setError(err.message || 'Failed to delete epic')
      }
    }
    handleMenuClose()
  }

  if (epics.length === 0) {
    return (
      <Card>
        <CardContent>
          <Box textAlign="center" py={4}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No epics yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Create your first epic to start breaking down this initiative
            </Typography>
          </Box>
        </CardContent>
      </Card>
    )
  }

  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Grid container spacing={2}>
        {epics.map((epic) => (
          <Grid item xs={12} key={epic.id}>
            <Card
              sx={{
                '&:hover': { boxShadow: 3, cursor: 'pointer' },
                transition: 'box-shadow 0.2s'
              }}
              onClick={() => navigate(`/epics/${epic.id}`)}
            >
              <CardContent>
                <Box display="flex" alignItems="flex-start">
                  <IconButton size="small" sx={{ cursor: 'grab', mr: 1 }}>
                    <DragIcon />
                  </IconButton>

                  <Box flexGrow={1}>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={1}>
                      <Typography variant="h6" component="h3">
                        {epic.name}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={(e) => handleMenuOpen(e, epic)}
                      >
                        <MoreVertIcon />
                      </IconButton>
                    </Box>

                    <Box mb={2}>
                      <Chip
                        label={epic.status}
                        color={statusColors[epic.status]}
                        size="small"
                        sx={{ mr: 1 }}
                      />
                      <Chip
                        label={`Priority: ${epic.priority}`}
                        size="small"
                        variant="outlined"
                      />
                    </Box>

                    <Typography variant="body2" color="text.secondary" paragraph>
                      {epic.description}
                    </Typography>

                    <Grid container spacing={2} alignItems="center">
                      <Grid item xs={12} sm={6}>
                        <Typography variant="caption" color="text.secondary">
                          Story Points: {epic.story_points_completed} / {epic.story_points_total}
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={epic.story_points_total > 0
                            ? (epic.story_points_completed / epic.story_points_total) * 100
                            : 0
                          }
                          sx={{ mt: 0.5 }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="caption" color="text.secondary">
                          Progress: {epic.progress}%
                        </Typography>
                        <LinearProgress
                          variant="determinate"
                          value={epic.progress}
                          sx={{ mt: 0.5 }}
                        />
                      </Grid>
                    </Grid>

                    {(epic.start_date || epic.target_date) && (
                      <Box mt={2}>
                        <Typography variant="caption" color="text.secondary">
                          {epic.start_date && `Start: ${new Date(epic.start_date).toLocaleDateString()}`}
                          {epic.start_date && epic.target_date && ' • '}
                          {epic.target_date && `Target: ${new Date(epic.target_date).toLocaleDateString()}`}
                        </Typography>
                      </Box>
                    )}

                    {epic.labels && epic.labels.length > 0 && (
                      <Box mt={1}>
                        {epic.labels.map((label, index) => (
                          <Chip
                            key={index}
                            label={label}
                            size="small"
                            variant="outlined"
                            sx={{ mr: 0.5, mt: 0.5 }}
                          />
                        ))}
                      </Box>
                    )}
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleView}>
          <ViewIcon fontSize="small" sx={{ mr: 1 }} />
          View Details
        </MenuItem>
        <MenuItem onClick={handleEdit}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={handleDelete}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>
    </Box>
  )
}
