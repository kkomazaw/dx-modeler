import {
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineOppositeContent,
} from '@mui/lab'
import { Typography, Box, Chip, Paper } from '@mui/material'
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as CompleteIcon,
  Assignment as AssignIcon,
  Comment as CommentIcon,
  AlternateEmail as MentionIcon,
  SwapHoriz as StatusIcon,
  ThumbUp as ApproveIcon,
  ThumbDown as RejectIcon,
} from '@mui/icons-material'
import type { Activity, ActivityType } from '@/types/notification'

interface ActivityFeedProps {
  activities: Activity[]
}

const getActivityIcon = (type: ActivityType) => {
  switch (type) {
    case 'created':
      return <AddIcon />
    case 'updated':
      return <EditIcon />
    case 'deleted':
      return <DeleteIcon />
    case 'completed':
      return <CompleteIcon />
    case 'assigned':
      return <AssignIcon />
    case 'commented':
      return <CommentIcon />
    case 'mentioned':
      return <MentionIcon />
    case 'status_changed':
      return <StatusIcon />
    case 'approved':
      return <ApproveIcon />
    case 'rejected':
      return <RejectIcon />
    default:
      return <EditIcon />
  }
}

const getActivityColor = (type: ActivityType): 'primary' | 'success' | 'error' | 'warning' | 'info' | 'grey' => {
  switch (type) {
    case 'created':
      return 'success'
    case 'deleted':
      return 'error'
    case 'completed':
      return 'success'
    case 'approved':
      return 'success'
    case 'rejected':
      return 'error'
    case 'assigned':
      return 'info'
    case 'commented':
    case 'mentioned':
      return 'primary'
    case 'status_changed':
      return 'warning'
    default:
      return 'grey'
  }
}

export default function ActivityFeed({ activities }: ActivityFeedProps) {
  if (activities.length === 0) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          No recent activity
        </Typography>
      </Box>
    )
  }

  return (
    <Timeline position="right">
      {activities.map((activity, index) => (
        <TimelineItem key={activity.id}>
          <TimelineOppositeContent color="text.secondary" sx={{ flex: 0.3 }}>
            <Typography variant="caption">
              {new Date(activity.created_at).toLocaleString('default', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Typography>
          </TimelineOppositeContent>
          <TimelineSeparator>
            <TimelineDot color={getActivityColor(activity.activity_type)}>
              {getActivityIcon(activity.activity_type)}
            </TimelineDot>
            {index < activities.length - 1 && <TimelineConnector />}
          </TimelineSeparator>
          <TimelineContent>
            <Paper elevation={1} sx={{ p: 2, mb: 2 }}>
              <Box display="flex" alignItems="center" gap={1} mb={1}>
                <Chip
                  label={activity.activity_type.replace('_', ' ')}
                  size="small"
                  color={getActivityColor(activity.activity_type)}
                  sx={{ textTransform: 'capitalize', height: 20, fontSize: '0.7rem' }}
                />
                <Chip
                  label={activity.entity_type}
                  size="small"
                  variant="outlined"
                  sx={{ textTransform: 'capitalize', height: 20, fontSize: '0.7rem' }}
                />
              </Box>
              <Typography variant="body2" fontWeight="medium" gutterBottom>
                {activity.description}
              </Typography>
              {activity.entity_name && (
                <Typography variant="caption" color="text.secondary" display="block">
                  {activity.entity_name}
                </Typography>
              )}
              {activity.user_name && (
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                  by {activity.user_name}
                </Typography>
              )}
              {activity.changes && Object.keys(activity.changes).length > 0 && (
                <Box sx={{ mt: 1, p: 1, bgcolor: 'action.hover', borderRadius: 1 }}>
                  {Object.entries(activity.changes).map(([key, value]) => (
                    <Typography key={key} variant="caption" display="block" color="text.secondary">
                      <strong>{key}:</strong> {String(value)}
                    </Typography>
                  ))}
                </Box>
              )}
            </Paper>
          </TimelineContent>
        </TimelineItem>
      ))}
    </Timeline>
  )
}
