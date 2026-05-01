import { useState } from 'react'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Grid,
  Alert,
  Stack,
} from '@mui/material'
import {
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Flag as FlagIcon,
} from '@mui/icons-material'
import { userStoryApi } from '@/services/initiativeApi'
import type { UserStory, UserStoryStatus, UserStoryPriority } from '@/types/initiative'

const statusColors: Record<UserStoryStatus, 'default' | 'info' | 'warning' | 'success' | 'error'> = {
  backlog: 'default',
  todo: 'info',
  in_progress: 'warning',
  in_review: 'info',
  done: 'success',
  blocked: 'error',
}

const priorityColors: Record<UserStoryPriority, 'default' | 'info' | 'warning'> = {
  low: 'default',
  medium: 'info',
  high: 'warning',
}

interface UserStoryListProps {
  epicId: string
  stories: UserStory[]
  onStoriesChange: () => void
  onEditStory?: (story: UserStory) => void
}

export default function UserStoryList({
  epicId,
  stories,
  onStoriesChange,
  onEditStory,
}: UserStoryListProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedStory, setSelectedStory] = useState<UserStory | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, story: UserStory) => {
    setAnchorEl(event.currentTarget)
    setSelectedStory(story)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedStory(null)
  }

  const handleEdit = () => {
    if (selectedStory && onEditStory) {
      onEditStory(selectedStory)
    }
    handleMenuClose()
  }

  const handleDelete = async () => {
    if (!selectedStory) return

    if (window.confirm(`Delete user story "${selectedStory.title}"?`)) {
      try {
        await userStoryApi.deleteUserStory(selectedStory.id)
        onStoriesChange()
      } catch (err: any) {
        setError(err.message || 'Failed to delete user story')
      }
    }
    handleMenuClose()
  }

  const formatUserStory = (story: UserStory): string => {
    const parts = []
    if (story.user_type) parts.push(`As a ${story.user_type}`)
    parts.push(`I want to ${story.action}`)
    if (story.benefit) parts.push(`so that ${story.benefit}`)
    return parts.join(', ')
  }

  if (stories.length === 0) {
    return (
      <Card>
        <CardContent>
          <Box textAlign="center" py={4}>
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No user stories yet
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Create your first user story to start breaking down this epic
            </Typography>
          </Box>
        </CardContent>
      </Card>
    )
  }

  // Group stories by status
  const storyGroups = {
    backlog: stories.filter((s) => s.status === 'backlog'),
    todo: stories.filter((s) => s.status === 'todo'),
    in_progress: stories.filter((s) => s.status === 'in_progress'),
    in_review: stories.filter((s) => s.status === 'in_review'),
    done: stories.filter((s) => s.status === 'done'),
    blocked: stories.filter((s) => s.status === 'blocked'),
  }

  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Grid container spacing={2}>
        {Object.entries(storyGroups).map(([status, statusStories]) => (
          <Grid item xs={12} sm={6} md={4} lg={2} key={status}>
            <Box>
              <Box sx={{ mb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Typography variant="subtitle2" fontWeight="bold">
                  {status.replace('_', ' ').toUpperCase()}
                </Typography>
                <Chip label={statusStories.length} size="small" />
              </Box>
              <Stack spacing={1}>
                {statusStories.map((story) => (
                  <Card
                    key={story.id}
                    sx={{
                      '&:hover': { boxShadow: 2 },
                      cursor: 'pointer',
                      border: story.status === 'blocked' ? '2px solid' : 'none',
                      borderColor: 'error.main',
                    }}
                  >
                    <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                        <Typography variant="subtitle2" sx={{ flexGrow: 1, mb: 0.5 }}>
                          {story.title}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation()
                            handleMenuOpen(e, story)
                          }}
                        >
                          <MoreVertIcon fontSize="small" />
                        </IconButton>
                      </Box>

                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                        {formatUserStory(story)}
                      </Typography>

                      <Box display="flex" gap={0.5} flexWrap="wrap" mb={1}>
                        <Chip
                          label={story.priority}
                          color={priorityColors[story.priority]}
                          size="small"
                          sx={{ height: 20, fontSize: '0.7rem' }}
                        />
                        {story.story_points && (
                          <Chip
                            label={`${story.story_points} pts`}
                            size="small"
                            variant="outlined"
                            sx={{ height: 20, fontSize: '0.7rem' }}
                          />
                        )}
                        {story.status === 'blocked' && (
                          <Chip
                            icon={<FlagIcon sx={{ fontSize: '0.9rem' }} />}
                            label="Blocked"
                            color="error"
                            size="small"
                            sx={{ height: 20, fontSize: '0.7rem' }}
                          />
                        )}
                      </Box>

                      {story.labels && story.labels.length > 0 && (
                        <Box display="flex" gap={0.5} flexWrap="wrap">
                          {story.labels.slice(0, 2).map((label, index) => (
                            <Chip
                              key={index}
                              label={label}
                              size="small"
                              variant="outlined"
                              sx={{ height: 18, fontSize: '0.65rem' }}
                            />
                          ))}
                          {story.labels.length > 2 && (
                            <Typography variant="caption" color="text.secondary">
                              +{story.labels.length - 2}
                            </Typography>
                          )}
                        </Box>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            </Box>
          </Grid>
        ))}
      </Grid>

      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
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
