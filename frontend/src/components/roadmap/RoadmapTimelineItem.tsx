import { Box, Typography, Tooltip, LinearProgress, Chip } from '@mui/material'
import type { RoadmapItem, RoadmapItemType } from '@/types/roadmap'
import {
  AccountTree,
  WorkOutline,
  Stream,
  Computer,
  Flag,
  FiberManualRecord,
} from '@mui/icons-material'

interface RoadmapTimelineItemProps {
  item: RoadmapItem
  startDate: Date
  endDate: Date
  totalDays: number
  onItemClick?: (item: RoadmapItem) => void
}

const getItemIcon = (type: RoadmapItemType) => {
  switch (type) {
    case 'strategy':
      return <AccountTree fontSize="small" />
    case 'initiative':
      return <WorkOutline fontSize="small" />
    case 'epic':
      return <FiberManualRecord fontSize="small" />
    case 'workstream':
      return <Stream fontSize="small" />
    case 'system':
      return <Computer fontSize="small" />
    case 'milestone':
      return <Flag fontSize="small" />
    default:
      return <FiberManualRecord fontSize="small" />
  }
}

const getItemColor = (type: RoadmapItemType, customColor?: string) => {
  if (customColor) return customColor

  switch (type) {
    case 'strategy':
      return '#1976d2' // primary blue
    case 'initiative':
      return '#2e7d32' // green
    case 'epic':
      return '#9c27b0' // purple
    case 'workstream':
      return '#ed6c02' // orange
    case 'system':
      return '#0288d1' // light blue
    case 'milestone':
      return '#d32f2f' // red
    default:
      return '#757575' // gray
  }
}

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'completed':
    case 'done':
      return 'success'
    case 'in_progress':
    case 'active':
      return 'primary'
    case 'planned':
      return 'info'
    case 'on_hold':
      return 'warning'
    case 'cancelled':
    case 'archived':
      return 'default'
    default:
      return 'default'
  }
}

export default function RoadmapTimelineItem({
  item,
  startDate,
  endDate,
  totalDays,
  onItemClick,
}: RoadmapTimelineItemProps) {
  const itemStart = new Date(item.start_date)
  const itemEnd = new Date(item.end_date)

  // Calculate position and width as percentage
  const daysFromStart = Math.max(0, (itemStart.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))
  const itemDuration = (itemEnd.getTime() - itemStart.getTime()) / (1000 * 60 * 60 * 24)

  const leftPercent = (daysFromStart / totalDays) * 100
  const widthPercent = (itemDuration / totalDays) * 100

  const color = getItemColor(item.item_type, item.color)

  return (
    <Tooltip
      title={
        <Box>
          <Typography variant="subtitle2">{item.item_name}</Typography>
          {item.description && (
            <Typography variant="caption" display="block">
              {item.description}
            </Typography>
          )}
          <Typography variant="caption" display="block">
            {new Date(item.start_date).toLocaleDateString()} - {new Date(item.end_date).toLocaleDateString()}
          </Typography>
          <Typography variant="caption" display="block">
            Progress: {item.progress}%
          </Typography>
          {item.owner && (
            <Typography variant="caption" display="block">
              Owner: {item.owner}
            </Typography>
          )}
        </Box>
      }
      arrow
    >
      <Box
        sx={{
          position: 'absolute',
          left: `${leftPercent}%`,
          width: `${widthPercent}%`,
          minWidth: '60px',
          height: '40px',
          bgcolor: color,
          borderRadius: 1,
          p: 0.5,
          cursor: 'pointer',
          opacity: item.status === 'completed' ? 0.7 : 1,
          '&:hover': {
            opacity: 0.9,
            boxShadow: 2,
          },
          overflow: 'hidden',
        }}
        onClick={() => onItemClick?.(item)}
      >
        <Box display="flex" alignItems="center" gap={0.5} mb={0.5}>
          <Box sx={{ color: 'white', display: 'flex', alignItems: 'center' }}>
            {getItemIcon(item.item_type)}
          </Box>
          <Typography
            variant="caption"
            sx={{
              color: 'white',
              fontWeight: 'bold',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontSize: '0.7rem',
            }}
          >
            {item.item_name}
          </Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={item.progress}
          sx={{
            height: 4,
            borderRadius: 2,
            bgcolor: 'rgba(255,255,255,0.3)',
            '& .MuiLinearProgress-bar': {
              bgcolor: 'rgba(255,255,255,0.9)',
            },
          }}
        />
      </Box>
    </Tooltip>
  )
}
