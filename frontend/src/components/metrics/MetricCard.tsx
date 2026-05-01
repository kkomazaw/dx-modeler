import { Card, CardContent, Box, Typography, LinearProgress, Chip } from '@mui/material'
import {
  TrendingUp,
  TrendingDown,
  TrendingFlat,
  CheckCircle,
  Warning,
  Error as ErrorIcon,
} from '@mui/icons-material'
import type { Metric, MetricType } from '@/types/metrics'

interface MetricCardProps {
  metric: Metric
  showTarget?: boolean
}

const formatValue = (value: number, type: MetricType, unit?: string): string => {
  switch (type) {
    case 'percentage':
      return `${value.toFixed(1)}%`
    case 'currency':
      return `$${value.toLocaleString()}`
    case 'duration':
      return `${value} ${unit || 'days'}`
    case 'score':
      return `${value.toFixed(1)}/100`
    case 'count':
    default:
      return value.toLocaleString()
  }
}

const getTrendIcon = (direction?: string) => {
  switch (direction) {
    case 'up':
      return <TrendingUp color="success" />
    case 'down':
      return <TrendingDown color="error" />
    case 'stable':
    default:
      return <TrendingFlat color="action" />
  }
}

const getStatusIcon = (current: number, target?: number, type?: MetricType) => {
  if (!target) return null

  const percentage = (current / target) * 100

  if (percentage >= 100) {
    return <CheckCircle color="success" fontSize="small" />
  } else if (percentage >= 75) {
    return <CheckCircle color="info" fontSize="small" />
  } else if (percentage >= 50) {
    return <Warning color="warning" fontSize="small" />
  } else {
    return <ErrorIcon color="error" fontSize="small" />
  }
}

export default function MetricCard({ metric, showTarget = true }: MetricCardProps) {
  const progress = metric.target_value
    ? Math.min((metric.current_value / metric.target_value) * 100, 100)
    : 0

  return (
    <Card sx={{ height: '100%', '&:hover': { boxShadow: 3 } }}>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
          <Box flexGrow={1}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              {metric.name}
            </Typography>
            {metric.description && (
              <Typography variant="caption" color="text.secondary" display="block">
                {metric.description}
              </Typography>
            )}
          </Box>
          <Box display="flex" alignItems="center" gap={0.5}>
            {metric.trend_direction && getTrendIcon(metric.trend_direction)}
            {metric.target_value && getStatusIcon(metric.current_value, metric.target_value, metric.type)}
          </Box>
        </Box>

        <Box mb={2}>
          <Typography variant="h4" component="div" fontWeight="bold">
            {formatValue(metric.current_value, metric.type, metric.unit)}
          </Typography>
          {showTarget && metric.target_value && (
            <Typography variant="body2" color="text.secondary">
              Target: {formatValue(metric.target_value, metric.type, metric.unit)}
            </Typography>
          )}
        </Box>

        {metric.target_value && (
          <Box mb={2}>
            <Box display="flex" justifyContent="space-between" mb={0.5}>
              <Typography variant="caption" color="text.secondary">
                Progress
              </Typography>
              <Typography variant="caption" fontWeight="bold">
                {progress.toFixed(1)}%
              </Typography>
            </Box>
            <LinearProgress
              variant="determinate"
              value={progress}
              color={
                progress >= 100 ? 'success' :
                progress >= 75 ? 'info' :
                progress >= 50 ? 'warning' :
                'error'
              }
              sx={{ height: 6, borderRadius: 3 }}
            />
          </Box>
        )}

        <Box display="flex" gap={0.5} flexWrap="wrap">
          <Chip
            label={metric.category}
            size="small"
            variant="outlined"
            sx={{ textTransform: 'capitalize' }}
          />
          {metric.change_percentage !== undefined && metric.change_percentage !== 0 && (
            <Chip
              label={`${metric.change_percentage > 0 ? '+' : ''}${metric.change_percentage.toFixed(1)}%`}
              size="small"
              color={metric.change_percentage > 0 ? 'success' : 'error'}
            />
          )}
        </Box>
      </CardContent>
    </Card>
  )
}
