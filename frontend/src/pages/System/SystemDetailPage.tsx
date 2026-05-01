import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Container,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Chip,
  Divider,
  Alert,
  CircularProgress,
  Paper,
  List,
  ListItem,
  ListItemText,
  Link,
} from '@mui/material'
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
  OpenInNew as OpenInNewIcon,
  Computer as ComputerIcon,
  Phone as PhoneIcon,
  Api as ApiIcon,
  Storage as StorageIcon,
  Cloud as CloudIcon,
  Assessment as AssessmentIcon,
  Category as CategoryIcon,
} from '@mui/icons-material'
import { systemApi } from '@/services/systemApi'
import type { System, SystemStatus, SystemType, SystemHealthStatus } from '@/types/system'
import SystemFormDialog from '@/components/system/SystemFormDialog'

const statusColors: Record<SystemStatus, 'default' | 'success' | 'warning' | 'error'> = {
  active: 'success',
  planned: 'default',
  deprecated: 'warning',
  retired: 'error',
}

const healthColors: Record<SystemHealthStatus, 'success' | 'warning' | 'error' | 'default'> = {
  healthy: 'success',
  warning: 'warning',
  critical: 'error',
  unknown: 'default',
}

const systemTypeIcons: Record<SystemType, React.ReactElement> = {
  web_application: <ComputerIcon fontSize="large" />,
  mobile_application: <PhoneIcon fontSize="large" />,
  api: <ApiIcon fontSize="large" />,
  database: <StorageIcon fontSize="large" />,
  infrastructure: <CloudIcon fontSize="large" />,
  analytics: <AssessmentIcon fontSize="large" />,
  other: <CategoryIcon fontSize="large" />,
}

export default function SystemDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [system, setSystem] = useState<System | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    if (id) {
      loadSystem()
    }
  }, [id])

  const loadSystem = async () => {
    if (!id) return

    try {
      setLoading(true)
      setError(null)
      const data = await systemApi.getSystem(id)
      setSystem(data)
    } catch (err: any) {
      setError(err.message || 'Failed to load system')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!system) return

    if (window.confirm(`Delete system "${system.name}"?`)) {
      try {
        await systemApi.deleteSystem(system.id)
        navigate('/systems')
      } catch (err: any) {
        setError(err.message || 'Failed to delete system')
      }
    }
  }

  if (loading) {
    return (
      <Container maxWidth="xl">
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    )
  }

  if (error || !system) {
    return (
      <Container maxWidth="xl">
        <Alert severity="error" sx={{ mt: 2 }}>
          {error || 'System not found'}
        </Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/systems')}
          sx={{ mt: 2 }}
        >
          Back to Systems
        </Button>
      </Container>
    )
  }

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/systems')}
          sx={{ mb: 2 }}
        >
          Back to Systems
        </Button>

        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Box display="flex" alignItems="center" gap={2} mb={1}>
              <Box sx={{ color: 'primary.main' }}>
                {systemTypeIcons[system.type]}
              </Box>
              <Typography variant="h4" component="h1">
                {system.name}
              </Typography>
            </Box>
            <Box sx={{ mb: 2 }}>
              <Chip
                label={system.status.replace('_', ' ')}
                color={statusColors[system.status]}
                size="small"
                sx={{ mr: 1 }}
              />
              <Chip
                label={system.health_status}
                color={healthColors[system.health_status]}
                size="small"
                sx={{ mr: 1 }}
              />
              <Chip
                label={system.type.replace('_', ' ')}
                size="small"
                variant="outlined"
              />
            </Box>
          </Box>
          <Box>
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => setDialogOpen(true)}
              sx={{ mr: 1 }}
            >
              Edit
            </Button>
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={handleDelete}
            >
              Delete
            </Button>
          </Box>
        </Box>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          {system.description && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Description
                </Typography>
                <Typography variant="body1" paragraph>
                  {system.description}
                </Typography>
              </CardContent>
            </Card>
          )}

          {system.tech_stack && system.tech_stack.length > 0 && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Technology Stack
                </Typography>
                <Box display="flex" gap={1} flexWrap="wrap">
                  {system.tech_stack.map((tech, index) => (
                    <Chip
                      key={index}
                      label={tech}
                      variant="outlined"
                    />
                  ))}
                </Box>
              </CardContent>
            </Card>
          )}

          {system.dependencies && system.dependencies.length > 0 && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Dependencies
                </Typography>
                <List>
                  {system.dependencies.map((dep, index) => (
                    <ListItem key={index} sx={{ px: 0 }}>
                      <ListItemText primary={dep} />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          )}

          {system.metrics && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  System Metrics
                </Typography>
                <Grid container spacing={2}>
                  {system.metrics.uptime !== undefined && (
                    <Grid item xs={12} sm={6}>
                      <Paper sx={{ p: 2 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Uptime
                        </Typography>
                        <Typography variant="h4" color="primary">
                          {system.metrics.uptime}%
                        </Typography>
                      </Paper>
                    </Grid>
                  )}
                  {system.metrics.response_time !== undefined && (
                    <Grid item xs={12} sm={6}>
                      <Paper sx={{ p: 2 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Response Time
                        </Typography>
                        <Typography variant="h4" color="primary">
                          {system.metrics.response_time}ms
                        </Typography>
                      </Paper>
                    </Grid>
                  )}
                  {system.metrics.error_rate !== undefined && (
                    <Grid item xs={12} sm={6}>
                      <Paper sx={{ p: 2 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Error Rate
                        </Typography>
                        <Typography variant="h4" color="primary">
                          {system.metrics.error_rate}%
                        </Typography>
                      </Paper>
                    </Grid>
                  )}
                  {system.metrics.user_count !== undefined && (
                    <Grid item xs={12} sm={6}>
                      <Paper sx={{ p: 2 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Active Users
                        </Typography>
                        <Typography variant="h4" color="primary">
                          {system.metrics.user_count.toLocaleString()}
                        </Typography>
                      </Paper>
                    </Grid>
                  )}
                  {system.metrics.transaction_count !== undefined && (
                    <Grid item xs={12} sm={6}>
                      <Paper sx={{ p: 2 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          Transactions
                        </Typography>
                        <Typography variant="h4" color="primary">
                          {system.metrics.transaction_count.toLocaleString()}
                        </Typography>
                      </Paper>
                    </Grid>
                  )}
                </Grid>
              </CardContent>
            </Card>
          )}
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              System Information
            </Typography>
            <Divider sx={{ my: 1 }} />

            {system.owner && (
              <Box mb={2}>
                <Typography variant="caption" color="text.secondary">
                  Owner
                </Typography>
                <Typography variant="body2">
                  {system.owner}
                </Typography>
              </Box>
            )}

            <Box mb={2}>
              <Typography variant="caption" color="text.secondary">
                Type
              </Typography>
              <Typography variant="body2">
                {system.type.replace('_', ' ')}
              </Typography>
            </Box>

            <Box mb={2}>
              <Typography variant="caption" color="text.secondary">
                Status
              </Typography>
              <Typography variant="body2">
                {system.status.replace('_', ' ')}
              </Typography>
            </Box>

            <Box mb={2}>
              <Typography variant="caption" color="text.secondary">
                Health Status
              </Typography>
              <Typography variant="body2">
                {system.health_status}
              </Typography>
            </Box>

            <Box mb={2}>
              <Typography variant="caption" color="text.secondary">
                Created
              </Typography>
              <Typography variant="body2">
                {new Date(system.created_at).toLocaleDateString()}
              </Typography>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary">
                Last Updated
              </Typography>
              <Typography variant="body2">
                {new Date(system.updated_at).toLocaleDateString()}
              </Typography>
            </Box>
          </Paper>

          {(system.url || system.repository_url || system.documentation_url) && (
            <Paper sx={{ p: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Links
              </Typography>
              <Divider sx={{ my: 1 }} />

              {system.url && (
                <Box mb={1}>
                  <Link
                    href={system.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                  >
                    Application URL
                    <OpenInNewIcon fontSize="small" />
                  </Link>
                </Box>
              )}

              {system.repository_url && (
                <Box mb={1}>
                  <Link
                    href={system.repository_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                  >
                    Repository
                    <OpenInNewIcon fontSize="small" />
                  </Link>
                </Box>
              )}

              {system.documentation_url && (
                <Box>
                  <Link
                    href={system.documentation_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                  >
                    Documentation
                    <OpenInNewIcon fontSize="small" />
                  </Link>
                </Box>
              )}
            </Paper>
          )}
        </Grid>
      </Grid>

      <SystemFormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSuccess={() => {
          loadSystem()
          setDialogOpen(false)
        }}
        system={system}
      />
    </Container>
  )
}
