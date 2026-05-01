import { useState } from 'react'
import {
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Typography,
  Box,
  Chip,
  Divider,
  Menu,
  MenuItem,
} from '@mui/material'
import {
  Info as InfoIcon,
  CheckCircle as SuccessIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Comment as CommentIcon,
  Assignment as AssignmentIcon,
  AlternateEmail as MentionIcon,
  Circle as CircleIcon,
  MoreVert as MoreVertIcon,
} from '@mui/icons-material'
import type { Notification, NotificationType, NotificationPriority } from '@/types/notification'
import { notificationApi } from '@/services/notificationApi'

interface NotificationListProps {
  notifications: Notification[]
  onNotificationClick?: (notification: Notification) => void
  onNotificationUpdate?: () => void
}

const getNotificationIcon = (type: NotificationType) => {
  switch (type) {
    case 'success':
      return <SuccessIcon color="success" />
    case 'warning':
      return <WarningIcon color="warning" />
    case 'error':
      return <ErrorIcon color="error" />
    case 'comment':
      return <CommentIcon color="primary" />
    case 'assignment':
      return <AssignmentIcon color="primary" />
    case 'mention':
      return <MentionIcon color="primary" />
    case 'info':
    default:
      return <InfoIcon color="info" />
  }
}

const getPriorityColor = (priority: NotificationPriority) => {
  switch (priority) {
    case 'urgent':
      return 'error'
    case 'high':
      return 'warning'
    case 'medium':
      return 'info'
    case 'low':
    default:
      return 'default'
  }
}

export default function NotificationList({
  notifications,
  onNotificationClick,
  onNotificationUpdate,
}: NotificationListProps) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedNotification, setSelectedNotification] = useState<Notification | null>(null)

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, notification: Notification) => {
    event.stopPropagation()
    setAnchorEl(event.currentTarget)
    setSelectedNotification(notification)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedNotification(null)
  }

  const handleMarkAsRead = async () => {
    if (selectedNotification && !selectedNotification.is_read) {
      try {
        await notificationApi.markAsRead(selectedNotification.id)
        onNotificationUpdate?.()
      } catch (err) {
        console.error('Failed to mark notification as read:', err)
      }
    }
    handleMenuClose()
  }

  const handleDelete = async () => {
    if (selectedNotification) {
      try {
        await notificationApi.deleteNotification(selectedNotification.id)
        onNotificationUpdate?.()
      } catch (err) {
        console.error('Failed to delete notification:', err)
      }
    }
    handleMenuClose()
  }

  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.is_read) {
      try {
        await notificationApi.markAsRead(notification.id)
        onNotificationUpdate?.()
      } catch (err) {
        console.error('Failed to mark notification as read:', err)
      }
    }
    onNotificationClick?.(notification)
  }

  if (notifications.length === 0) {
    return (
      <Box sx={{ p: 3, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          No notifications
        </Typography>
      </Box>
    )
  }

  return (
    <>
      <List sx={{ width: '100%', maxWidth: '100%', p: 0 }}>
        {notifications.map((notification, index) => (
          <Box key={notification.id}>
            <ListItem
              alignItems="flex-start"
              sx={{
                bgcolor: notification.is_read ? 'transparent' : 'action.hover',
                cursor: 'pointer',
                '&:hover': {
                  bgcolor: 'action.selected',
                },
              }}
              onClick={() => handleNotificationClick(notification)}
              secondaryAction={
                <IconButton
                  edge="end"
                  size="small"
                  onClick={(e) => handleMenuOpen(e, notification)}
                >
                  <MoreVertIcon />
                </IconButton>
              }
            >
              <ListItemIcon sx={{ mt: 1 }}>
                {getNotificationIcon(notification.type)}
              </ListItemIcon>
              <ListItemText
                primary={
                  <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                    {!notification.is_read && (
                      <CircleIcon sx={{ fontSize: 8, color: 'primary.main' }} />
                    )}
                    <Typography variant="subtitle2" component="span">
                      {notification.title}
                    </Typography>
                    <Chip
                      label={notification.priority}
                      size="small"
                      color={getPriorityColor(notification.priority)}
                      sx={{ height: 20, fontSize: '0.7rem' }}
                    />
                  </Box>
                }
                secondary={
                  <Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                      {notification.message}
                    </Typography>
                    {notification.entity_type && notification.entity_name && (
                      <Chip
                        label={`${notification.entity_type}: ${notification.entity_name}`}
                        size="small"
                        variant="outlined"
                        sx={{ height: 20, fontSize: '0.65rem', mr: 0.5 }}
                      />
                    )}
                    <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                      {new Date(notification.created_at).toLocaleString()}
                      {notification.created_by_name && ` • ${notification.created_by_name}`}
                    </Typography>
                  </Box>
                }
              />
            </ListItem>
            {index < notifications.length - 1 && <Divider />}
          </Box>
        ))}
      </List>

      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose}>
        <MenuItem onClick={handleMarkAsRead} disabled={selectedNotification?.is_read}>
          Mark as read
        </MenuItem>
        <MenuItem onClick={handleDelete}>Delete</MenuItem>
      </Menu>
    </>
  )
}
