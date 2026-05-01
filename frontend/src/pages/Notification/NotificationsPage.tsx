import { useState, useEffect } from 'react'
import {
  Container,
  Typography,
  Box,
  Paper,
  Tabs,
  Tab,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  CircularProgress,
  Alert,
  Chip,
  Switch,
  FormControlLabel,
} from '@mui/material'
import {
  Notifications as NotificationsIcon,
  Timeline as TimelineIcon,
  Settings as SettingsIcon,
  DoneAll as DoneAllIcon,
} from '@mui/icons-material'
import { notificationApi, activityApi, notificationPreferencesApi } from '@/services/notificationApi'
import type {
  Notification,
  Activity,
  NotificationPreferences,
  NotificationType,
  NotificationPriority,
  ActivityType,
} from '@/types/notification'
import { useAuthStore } from '@/store/auth/authStore'
import NotificationList from '@/components/notification/NotificationList'
import ActivityFeed from '@/components/notification/ActivityFeed'

interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props
  return (
    <div hidden={value !== index} {...other}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  )
}

export default function NotificationsPage() {
  const { user } = useAuthStore()
  const userId = user?.id || ''
  const organizationId = user?.organization_id || ''

  const [tabValue, setTabValue] = useState(0)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [filterType, setFilterType] = useState<string>('all')
  const [filterPriority, setFilterPriority] = useState<string>('all')
  const [filterRead, setFilterRead] = useState<string>('all')
  const [filterActivityType, setFilterActivityType] = useState<string>('all')

  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    if (userId) {
      if (tabValue === 0) {
        loadNotifications()
      } else if (tabValue === 1) {
        loadActivities()
      } else {
        loadPreferences()
      }
    }
  }, [userId, organizationId, tabValue, filterType, filterPriority, filterRead, filterActivityType])

  const loadNotifications = async () => {
    try {
      setLoading(true)
      setError(null)

      const params: any = {
        user_id: userId,
        organization_id: organizationId,
      }

      if (filterType !== 'all') params.type = filterType
      if (filterPriority !== 'all') params.priority = filterPriority
      if (filterRead !== 'all') params.is_read = filterRead === 'read'

      const response = await notificationApi.listNotifications(params)
      setNotifications(response.notifications)
      setUnreadCount(response.unread_count)
    } catch (err: any) {
      setError(err.message || 'Failed to load notifications')
    } finally {
      setLoading(false)
    }
  }

  const loadActivities = async () => {
    try {
      setLoading(true)
      setError(null)

      const params: any = {
        organization_id: organizationId,
      }

      if (filterActivityType !== 'all') params.activity_type = filterActivityType

      const response = await activityApi.listActivities(params)
      setActivities(response.activities)
    } catch (err: any) {
      setError(err.message || 'Failed to load activities')
    } finally {
      setLoading(false)
    }
  }

  const loadPreferences = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await notificationPreferencesApi.getPreferences(userId)
      setPreferences(response)
    } catch (err: any) {
      setError(err.message || 'Failed to load preferences')
    } finally {
      setLoading(false)
    }
  }

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue)
  }

  const handleMarkAllAsRead = async () => {
    try {
      await notificationApi.markAllAsRead(userId)
      await loadNotifications()
    } catch (err: any) {
      setError(err.message || 'Failed to mark all as read')
    }
  }

  const handlePreferenceChange = async (field: string, value: any) => {
    if (!preferences) return

    try {
      const updated = await notificationPreferencesApi.updatePreferences(userId, {
        [field]: value,
      })
      setPreferences(updated)
    } catch (err: any) {
      setError(err.message || 'Failed to update preferences')
    }
  }

  if (loading && !notifications.length && !activities.length && !preferences) {
    return (
      <Container maxWidth="xl">
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    )
  }

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h4" component="h1">
            Notifications & Activity
          </Typography>
          {tabValue === 0 && unreadCount > 0 && (
            <Button
              variant="outlined"
              startIcon={<DoneAllIcon />}
              onClick={handleMarkAllAsRead}
            >
              Mark All as Read ({unreadCount})
            </Button>
          )}
        </Box>
        <Typography variant="body1" color="text.secondary">
          Stay updated with notifications and track organization activity
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab
            icon={<NotificationsIcon />}
            label={`Notifications ${unreadCount > 0 ? `(${unreadCount})` : ''}`}
            iconPosition="start"
          />
          <Tab icon={<TimelineIcon />} label="Activity Feed" iconPosition="start" />
          <Tab icon={<SettingsIcon />} label="Preferences" iconPosition="start" />
        </Tabs>
      </Box>

      {/* Notifications Tab */}
      <TabPanel value={tabValue} index={0}>
        <Box sx={{ mb: 3 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Type</InputLabel>
                <Select
                  value={filterType}
                  label="Type"
                  onChange={(e) => setFilterType(e.target.value)}
                >
                  <MenuItem value="all">All Types</MenuItem>
                  <MenuItem value="info">Info</MenuItem>
                  <MenuItem value="success">Success</MenuItem>
                  <MenuItem value="warning">Warning</MenuItem>
                  <MenuItem value="error">Error</MenuItem>
                  <MenuItem value="mention">Mention</MenuItem>
                  <MenuItem value="assignment">Assignment</MenuItem>
                  <MenuItem value="comment">Comment</MenuItem>
                  <MenuItem value="status_change">Status Change</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Priority</InputLabel>
                <Select
                  value={filterPriority}
                  label="Priority"
                  onChange={(e) => setFilterPriority(e.target.value)}
                >
                  <MenuItem value="all">All Priorities</MenuItem>
                  <MenuItem value="urgent">Urgent</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="low">Low</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={filterRead}
                  label="Status"
                  onChange={(e) => setFilterRead(e.target.value)}
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="unread">Unread</MenuItem>
                  <MenuItem value="read">Read</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>

        <Paper>
          <NotificationList
            notifications={notifications}
            onNotificationUpdate={loadNotifications}
          />
        </Paper>
      </TabPanel>

      {/* Activity Feed Tab */}
      <TabPanel value={tabValue} index={1}>
        <Box sx={{ mb: 3 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Activity Type</InputLabel>
                <Select
                  value={filterActivityType}
                  label="Activity Type"
                  onChange={(e) => setFilterActivityType(e.target.value)}
                >
                  <MenuItem value="all">All Activities</MenuItem>
                  <MenuItem value="created">Created</MenuItem>
                  <MenuItem value="updated">Updated</MenuItem>
                  <MenuItem value="deleted">Deleted</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                  <MenuItem value="assigned">Assigned</MenuItem>
                  <MenuItem value="commented">Commented</MenuItem>
                  <MenuItem value="status_changed">Status Changed</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>

        <Paper sx={{ p: 2 }}>
          <ActivityFeed activities={activities} />
        </Paper>
      </TabPanel>

      {/* Preferences Tab */}
      <TabPanel value={tabValue} index={2}>
        {preferences && (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Notification Channels
                </Typography>
                <Box display="flex" flexDirection="column" gap={2}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={preferences.in_app_enabled}
                        onChange={(e) => handlePreferenceChange('in_app_enabled', e.target.checked)}
                      />
                    }
                    label="In-App Notifications"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={preferences.email_enabled}
                        onChange={(e) => handlePreferenceChange('email_enabled', e.target.checked)}
                      />
                    }
                    label="Email Notifications"
                  />
                </Box>
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Notification Types
                </Typography>
                <Box display="flex" flexDirection="column" gap={2}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={preferences.mention_notifications}
                        onChange={(e) => handlePreferenceChange('mention_notifications', e.target.checked)}
                      />
                    }
                    label="Mentions"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={preferences.assignment_notifications}
                        onChange={(e) => handlePreferenceChange('assignment_notifications', e.target.checked)}
                      />
                    }
                    label="Assignments"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={preferences.comment_notifications}
                        onChange={(e) => handlePreferenceChange('comment_notifications', e.target.checked)}
                      />
                    }
                    label="Comments"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={preferences.status_change_notifications}
                        onChange={(e) => handlePreferenceChange('status_change_notifications', e.target.checked)}
                      />
                    }
                    label="Status Changes"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={preferences.deadline_notifications}
                        onChange={(e) => handlePreferenceChange('deadline_notifications', e.target.checked)}
                      />
                    }
                    label="Deadlines"
                  />
                </Box>
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Digest Settings
                </Typography>
                <Box display="flex" flexDirection="column" gap={2}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={preferences.daily_digest}
                        onChange={(e) => handlePreferenceChange('daily_digest', e.target.checked)}
                      />
                    }
                    label="Daily Digest Email"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={preferences.weekly_summary}
                        onChange={(e) => handlePreferenceChange('weekly_summary', e.target.checked)}
                      />
                    }
                    label="Weekly Summary Email"
                  />
                </Box>
              </Paper>
            </Grid>
          </Grid>
        )}
      </TabPanel>
    </Container>
  )
}
