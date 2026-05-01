import { useState, useEffect } from 'react'
import {
  Container,
  Typography,
  Box,
  Paper,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Alert,
  Chip,
  Card,
  CardContent,
  IconButton,
  Menu,
  MenuItem as MenuItemComponent,
  Tabs,
  Tab,
  Divider,
} from '@mui/material'
import {
  Add as AddIcon,
  Flag as FlagIcon,
  CalendarToday,
  ViewWeek,
  ViewModule,
  Edit as EditIcon,
  Delete as DeleteIcon,
  MoreVert as MoreVertIcon,
} from '@mui/icons-material'
import { roadmapApi, milestoneApi } from '@/services/roadmapApi'
import type { RoadmapItem, Milestone, RoadmapViewMode, RoadmapItemType } from '@/types/roadmap'
import { useAuthStore } from '@/store/auth/authStore'
import RoadmapTimelineItem from '@/components/roadmap/RoadmapTimelineItem'
import MilestoneFormDialog from '@/components/roadmap/MilestoneFormDialog'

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

export default function RoadmapPage() {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [tabValue, setTabValue] = useState(0)
  const [roadmapItems, setRoadmapItems] = useState<RoadmapItem[]>([])
  const [milestones, setMilestones] = useState<Milestone[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [viewMode, setViewMode] = useState<RoadmapViewMode>('quarter')
  const [filterItemType, setFilterItemType] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')

  const [milestoneDialogOpen, setMilestoneDialogOpen] = useState(false)
  const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(null)

  const [milestoneAnchorEl, setMilestoneAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedMilestone, setSelectedMilestone] = useState<Milestone | null>(null)

  // Calculate date range based on view mode
  const getDateRange = () => {
    const now = new Date()
    const start = new Date(now.getFullYear(), 0, 1) // Start of year
    const end = new Date(now.getFullYear() + 1, 11, 31) // End of next year

    switch (viewMode) {
      case 'quarter':
        return { start, end }
      case 'month':
        return {
          start: new Date(now.getFullYear(), now.getMonth() - 3, 1),
          end: new Date(now.getFullYear(), now.getMonth() + 9, 0),
        }
      case 'week':
        return {
          start: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
          end: new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000),
        }
      default:
        return { start, end }
    }
  }

  const dateRange = getDateRange()
  const totalDays = (dateRange.end.getTime() - dateRange.start.getTime()) / (1000 * 60 * 60 * 24)

  useEffect(() => {
    if (organizationId) {
      if (tabValue === 0) {
        loadRoadmap()
      } else {
        loadMilestones()
      }
    }
  }, [organizationId, tabValue, viewMode, filterItemType, filterStatus])

  const loadRoadmap = async () => {
    try {
      setLoading(true)
      setError(null)

      const params: any = {
        organization_id: organizationId,
        start_date: dateRange.start.toISOString().split('T')[0],
        end_date: dateRange.end.toISOString().split('T')[0],
      }

      if (filterItemType !== 'all') {
        params.item_type = filterItemType
      }

      if (filterStatus !== 'all') {
        params.status = filterStatus
      }

      const response = await roadmapApi.getRoadmapItems(params)
      setRoadmapItems(response.items)
    } catch (err: any) {
      setError(err.message || 'Failed to load roadmap')
    } finally {
      setLoading(false)
    }
  }

  const loadMilestones = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await milestoneApi.listMilestones({
        organization_id: organizationId,
      })
      setMilestones(response.milestones)
    } catch (err: any) {
      setError(err.message || 'Failed to load milestones')
    } finally {
      setLoading(false)
    }
  }

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue)
  }

  const handleMilestoneMenuOpen = (event: React.MouseEvent<HTMLElement>, milestone: Milestone) => {
    event.stopPropagation()
    setMilestoneAnchorEl(event.currentTarget)
    setSelectedMilestone(milestone)
  }

  const handleMilestoneMenuClose = () => {
    setMilestoneAnchorEl(null)
    setSelectedMilestone(null)
  }

  const handleMilestoneEdit = () => {
    if (selectedMilestone) {
      setEditingMilestone(selectedMilestone)
      setMilestoneDialogOpen(true)
    }
    handleMilestoneMenuClose()
  }

  const handleMilestoneDelete = async () => {
    if (selectedMilestone && window.confirm(`Delete milestone "${selectedMilestone.name}"?`)) {
      try {
        await milestoneApi.deleteMilestone(selectedMilestone.id)
        await loadMilestones()
      } catch (err: any) {
        setError(err.message || 'Failed to delete milestone')
      }
    }
    handleMilestoneMenuClose()
  }

  // Generate timeline months/quarters
  const generateTimelineHeaders = () => {
    const headers: { label: string; startDate: Date; width: number }[] = []

    if (viewMode === 'quarter') {
      const startYear = dateRange.start.getFullYear()
      const endYear = dateRange.end.getFullYear()

      for (let year = startYear; year <= endYear; year++) {
        for (let quarter = 1; quarter <= 4; quarter++) {
          const qStart = new Date(year, (quarter - 1) * 3, 1)
          const qEnd = new Date(year, quarter * 3, 0)

          if (qEnd >= dateRange.start && qStart <= dateRange.end) {
            const daysInPeriod = (qEnd.getTime() - qStart.getTime()) / (1000 * 60 * 60 * 24)
            const widthPercent = (daysInPeriod / totalDays) * 100

            headers.push({
              label: `Q${quarter} ${year}`,
              startDate: qStart,
              width: widthPercent,
            })
          }
        }
      }
    } else if (viewMode === 'month') {
      let current = new Date(dateRange.start)
      while (current <= dateRange.end) {
        const monthStart = new Date(current.getFullYear(), current.getMonth(), 1)
        const monthEnd = new Date(current.getFullYear(), current.getMonth() + 1, 0)
        const daysInMonth = (monthEnd.getTime() - monthStart.getTime()) / (1000 * 60 * 60 * 24)
        const widthPercent = (daysInMonth / totalDays) * 100

        headers.push({
          label: monthStart.toLocaleString('default', { month: 'short', year: 'numeric' }),
          startDate: monthStart,
          width: widthPercent,
        })

        current = new Date(current.getFullYear(), current.getMonth() + 1, 1)
      }
    }

    return headers
  }

  const timelineHeaders = generateTimelineHeaders()

  // Group items by type
  const groupedItems = roadmapItems.reduce((acc, item) => {
    const type = item.item_type
    if (!acc[type]) {
      acc[type] = []
    }
    acc[type].push(item)
    return acc
  }, {} as Record<string, RoadmapItem[]>)

  const milestoneStatusColors: Record<string, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
    upcoming: 'info',
    in_progress: 'primary',
    completed: 'success',
    delayed: 'error',
  }

  if (loading && roadmapItems.length === 0 && milestones.length === 0) {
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
            Roadmap & Timeline
          </Typography>
          {tabValue === 1 && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setEditingMilestone(null)
                setMilestoneDialogOpen(true)
              }}
            >
              New Milestone
            </Button>
          )}
        </Box>
        <Typography variant="body1" color="text.secondary">
          Visualize and manage your strategic timeline
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="Timeline" />
          <Tab label={`Milestones (${milestones.length})`} />
        </Tabs>
      </Box>

      {/* Timeline Tab */}
      <TabPanel value={tabValue} index={0}>
        <Box sx={{ mb: 3 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>View Mode</InputLabel>
                <Select
                  value={viewMode}
                  label="View Mode"
                  onChange={(e) => setViewMode(e.target.value as RoadmapViewMode)}
                >
                  <MenuItem value="quarter">
                    <Box display="flex" alignItems="center" gap={1}>
                      <ViewModule fontSize="small" />
                      Quarterly
                    </Box>
                  </MenuItem>
                  <MenuItem value="month">
                    <Box display="flex" alignItems="center" gap={1}>
                      <ViewWeek fontSize="small" />
                      Monthly
                    </Box>
                  </MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Item Type</InputLabel>
                <Select
                  value={filterItemType}
                  label="Item Type"
                  onChange={(e) => setFilterItemType(e.target.value)}
                >
                  <MenuItem value="all">All Types</MenuItem>
                  <MenuItem value="strategy">Strategy</MenuItem>
                  <MenuItem value="initiative">Initiative</MenuItem>
                  <MenuItem value="epic">Epic</MenuItem>
                  <MenuItem value="workstream">Workstream</MenuItem>
                  <MenuItem value="system">System</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={filterStatus}
                  label="Status"
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="planned">Planned</MenuItem>
                  <MenuItem value="in_progress">In Progress</MenuItem>
                  <MenuItem value="completed">Completed</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>

        {roadmapItems.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <CalendarToday sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No roadmap items found
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Roadmap items are automatically generated from your initiatives, epics, and workstreams
            </Typography>
          </Paper>
        ) : (
          <Paper sx={{ p: 2, overflowX: 'auto' }}>
            {/* Timeline Header */}
            <Box sx={{ minWidth: '1200px' }}>
              <Box display="flex" borderBottom={1} borderColor="divider" pb={1} mb={2}>
                {timelineHeaders.map((header, index) => (
                  <Box
                    key={index}
                    sx={{
                      width: `${header.width}%`,
                      textAlign: 'center',
                      borderRight: index < timelineHeaders.length - 1 ? 1 : 0,
                      borderColor: 'divider',
                    }}
                  >
                    <Typography variant="subtitle2" fontWeight="bold">
                      {header.label}
                    </Typography>
                  </Box>
                ))}
              </Box>

              {/* Timeline Items by Type */}
              {Object.entries(groupedItems).map(([type, items]) => (
                <Box key={type} sx={{ mb: 3 }}>
                  <Typography variant="subtitle2" fontWeight="bold" textTransform="capitalize" mb={1}>
                    {type.replace('_', ' ')} ({items.length})
                  </Typography>
                  <Box sx={{ position: 'relative', minHeight: `${items.length * 50}px` }}>
                    {items.map((item, index) => (
                      <Box
                        key={item.id}
                        sx={{
                          position: 'relative',
                          height: '50px',
                          borderBottom: index < items.length - 1 ? 1 : 0,
                          borderColor: 'divider',
                        }}
                      >
                        <RoadmapTimelineItem
                          item={item}
                          startDate={dateRange.start}
                          endDate={dateRange.end}
                          totalDays={totalDays}
                        />
                      </Box>
                    ))}
                  </Box>
                  <Divider sx={{ my: 2 }} />
                </Box>
              ))}
            </Box>
          </Paper>
        )}
      </TabPanel>

      {/* Milestones Tab */}
      <TabPanel value={tabValue} index={1}>
        {milestones.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <FlagIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No milestones yet
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={2}>
              Create milestones to track important dates and deliverables
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setEditingMilestone(null)
                setMilestoneDialogOpen(true)
              }}
            >
              Create Milestone
            </Button>
          </Paper>
        ) : (
          <Grid container spacing={3}>
            {milestones.map((milestone) => (
              <Grid item xs={12} md={6} lg={4} key={milestone.id}>
                <Card>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Box display="flex" alignItems="center" gap={1} flexGrow={1}>
                        <FlagIcon color="primary" />
                        <Typography variant="h6">{milestone.name}</Typography>
                      </Box>
                      <IconButton size="small" onClick={(e) => handleMilestoneMenuOpen(e, milestone)}>
                        <MoreVertIcon />
                      </IconButton>
                    </Box>

                    {milestone.description && (
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {milestone.description}
                      </Typography>
                    )}

                    <Box display="flex" alignItems="center" gap={0.5} mb={2}>
                      <CalendarToday fontSize="small" sx={{ fontSize: '1rem' }} />
                      <Typography variant="body2" color="text.secondary">
                        {new Date(milestone.target_date).toLocaleDateString()}
                      </Typography>
                    </Box>

                    <Box display="flex" gap={0.5} flexWrap="wrap">
                      <Chip
                        label={milestone.milestone_type}
                        size="small"
                        variant="outlined"
                        sx={{ textTransform: 'capitalize' }}
                      />
                      <Chip
                        label={milestone.status.replace('_', ' ')}
                        size="small"
                        color={milestoneStatusColors[milestone.status]}
                      />
                    </Box>

                    {milestone.owner && (
                      <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                        Owner: {milestone.owner}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </TabPanel>

      {/* Milestone Menu */}
      <Menu anchorEl={milestoneAnchorEl} open={Boolean(milestoneAnchorEl)} onClose={handleMilestoneMenuClose}>
        <MenuItemComponent onClick={handleMilestoneEdit}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItemComponent>
        <MenuItemComponent onClick={handleMilestoneDelete}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItemComponent>
      </Menu>

      {/* Milestone Dialog */}
      <MilestoneFormDialog
        open={milestoneDialogOpen}
        onClose={() => {
          setMilestoneDialogOpen(false)
          setEditingMilestone(null)
        }}
        onSuccess={() => {
          loadMilestones()
          setMilestoneDialogOpen(false)
          setEditingMilestone(null)
        }}
        milestone={editingMilestone}
      />
    </Container>
  )
}
