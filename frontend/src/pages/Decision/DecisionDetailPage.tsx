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
  IconButton,
  Alert,
  CircularProgress,
  Paper,
  Divider,
  List,
  ListItem,
  ListItemText,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material'
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Gavel as DecisionIcon,
  Person as PersonIcon,
  CalendarToday as CalendarIcon,
  Group as GroupIcon,
  ExpandMore as ExpandMoreIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  TrendingUp as ProIcon,
  TrendingDown as ConIcon,
} from '@mui/icons-material'
import { decisionApi } from '@/services/decisionApi'
import type { Decision, DecisionStatus, ImpactLevel } from '@/types/decision'
import DecisionFormDialog from '@/components/decision/DecisionFormDialog'

const decisionStatusColors: Record<DecisionStatus, 'default' | 'primary' | 'info' | 'success' | 'warning' | 'error'> = {
  proposed: 'default',
  reviewing: 'info',
  decided: 'primary',
  approved: 'success',
  superseded: 'warning',
  rejected: 'error',
}

const impactLevelColors: Record<ImpactLevel, 'default' | 'info' | 'warning' | 'error'> = {
  low: 'default',
  medium: 'info',
  high: 'warning',
  critical: 'error',
}

export default function DecisionDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [decision, setDecision] = useState<Decision | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    if (id) {
      loadDecision()
    }
  }, [id])

  const loadDecision = async () => {
    if (!id) return
    try {
      setLoading(true)
      setError(null)
      const data = await decisionApi.getDecision(id)
      setDecision(data)
    } catch (err: any) {
      setError(err.message || 'Failed to load decision')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!decision || !window.confirm(`Delete decision "${decision.title}"?`)) return
    try {
      await decisionApi.deleteDecision(decision.id)
      navigate('/decisions')
    } catch (err: any) {
      setError(err.message || 'Failed to delete decision')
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

  if (!decision) {
    return (
      <Container maxWidth="xl">
        <Alert severity="error">Decision not found</Alert>
      </Container>
    )
  }

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Box display="flex" alignItems="center" gap={2} mb={2}>
          <IconButton onClick={() => navigate('/decisions')}>
            <ArrowBackIcon />
          </IconButton>
          <Box flexGrow={1}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <DecisionIcon color="primary" />
              <Typography variant="h4" component="h1">
                {decision.title}
              </Typography>
            </Box>
            <Box display="flex" gap={1} flexWrap="wrap">
              <Chip
                label={decision.category.replace('_', ' ')}
                size="small"
                variant="outlined"
              />
              <Chip
                label={decision.status.replace('_', ' ')}
                color={decisionStatusColors[decision.status]}
                size="small"
              />
              <Chip
                label={`${decision.impact_level} impact`}
                color={impactLevelColors[decision.impact_level]}
                size="small"
                variant="outlined"
              />
            </Box>
          </Box>
          <Button
            variant="outlined"
            startIcon={<EditIcon />}
            onClick={() => setDialogOpen(true)}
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

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Main Content */}
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Context
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Typography variant="body1" color="text.secondary" whiteSpace="pre-wrap">
                {decision.context}
              </Typography>
            </CardContent>
          </Card>

          {decision.options_considered && decision.options_considered.length > 0 && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Options Considered
                </Typography>
                <Divider sx={{ mb: 2 }} />

                {decision.options_considered.map((option, index) => (
                  <Accordion key={index} defaultExpanded={index === 0}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Box display="flex" alignItems="center" gap={1}>
                        {option.title === decision.selected_option && (
                          <CheckIcon color="success" fontSize="small" />
                        )}
                        <Typography variant="subtitle1">
                          {option.title}
                        </Typography>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      {option.description && (
                        <Typography variant="body2" color="text.secondary" paragraph>
                          {option.description}
                        </Typography>
                      )}

                      <Grid container spacing={2}>
                        {option.pros && option.pros.length > 0 && (
                          <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" gutterBottom color="success.main">
                              <ProIcon fontSize="small" sx={{ mr: 0.5, verticalAlign: 'middle' }} />
                              Pros
                            </Typography>
                            <List dense>
                              {option.pros.map((pro, idx) => (
                                <ListItem key={idx} sx={{ pl: 0 }}>
                                  <ListItemText primary={`+ ${pro}`} />
                                </ListItem>
                              ))}
                            </List>
                          </Grid>
                        )}

                        {option.cons && option.cons.length > 0 && (
                          <Grid item xs={12} sm={6}>
                            <Typography variant="subtitle2" gutterBottom color="error.main">
                              <ConIcon fontSize="small" sx={{ mr: 0.5, verticalAlign: 'middle' }} />
                              Cons
                            </Typography>
                            <List dense>
                              {option.cons.map((con, idx) => (
                                <ListItem key={idx} sx={{ pl: 0 }}>
                                  <ListItemText primary={`- ${con}`} />
                                </ListItem>
                              ))}
                            </List>
                          </Grid>
                        )}

                        {option.cost_estimate && (
                          <Grid item xs={12} sm={6}>
                            <Typography variant="caption" color="text.secondary">
                              Cost Estimate
                            </Typography>
                            <Typography variant="body2">
                              {option.cost_estimate}
                            </Typography>
                          </Grid>
                        )}

                        {option.effort_estimate && (
                          <Grid item xs={12} sm={6}>
                            <Typography variant="caption" color="text.secondary">
                              Effort Estimate
                            </Typography>
                            <Typography variant="body2">
                              {option.effort_estimate}
                            </Typography>
                          </Grid>
                        )}
                      </Grid>
                    </AccordionDetails>
                  </Accordion>
                ))}
              </CardContent>
            </Card>
          )}

          {decision.rationale && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Rationale
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="body1" color="text.secondary" whiteSpace="pre-wrap">
                  {decision.rationale}
                </Typography>
              </CardContent>
            </Card>
          )}

          {decision.consequences && decision.consequences.length > 0 && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Consequences & Impact
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <List>
                  {decision.consequences.map((consequence, index) => (
                    <ListItem key={index} sx={{ pl: 0 }}>
                      <ListItemText primary={`• ${consequence}`} />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          )}

          {decision.alternatives_rejected && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Alternatives Rejected
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="body1" color="text.secondary" whiteSpace="pre-wrap">
                  {decision.alternatives_rejected}
                </Typography>
              </CardContent>
            </Card>
          )}
        </Grid>

        {/* Sidebar */}
        <Grid item xs={12} md={4}>
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Decision Details
              </Typography>
              <Divider sx={{ mb: 2 }} />

              {decision.decision_maker && (
                <Box mb={2}>
                  <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                    <PersonIcon fontSize="small" color="action" />
                    <Typography variant="caption" color="text.secondary">
                      Decision Maker
                    </Typography>
                  </Box>
                  <Typography variant="body2">
                    {decision.decision_maker}
                  </Typography>
                </Box>
              )}

              {decision.stakeholders && decision.stakeholders.length > 0 && (
                <Box mb={2}>
                  <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                    <GroupIcon fontSize="small" color="action" />
                    <Typography variant="caption" color="text.secondary">
                      Stakeholders
                    </Typography>
                  </Box>
                  <Box display="flex" gap={0.5} flexWrap="wrap">
                    {decision.stakeholders.map((stakeholder, idx) => (
                      <Chip
                        key={idx}
                        label={stakeholder}
                        size="small"
                        variant="outlined"
                      />
                    ))}
                  </Box>
                </Box>
              )}

              {decision.decision_date && (
                <Box mb={2}>
                  <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                    <CalendarIcon fontSize="small" color="action" />
                    <Typography variant="caption" color="text.secondary">
                      Decision Date
                    </Typography>
                  </Box>
                  <Typography variant="body2">
                    {new Date(decision.decision_date).toLocaleDateString()}
                  </Typography>
                </Box>
              )}

              {decision.review_date && (
                <Box mb={2}>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Review Date
                  </Typography>
                  <Typography variant="body2">
                    {new Date(decision.review_date).toLocaleDateString()}
                  </Typography>
                </Box>
              )}

              {decision.superseded_by && (
                <Box mb={2}>
                  <Alert severity="warning" sx={{ mt: 1 }}>
                    This decision has been superseded
                  </Alert>
                </Box>
              )}

              <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  Created
                </Typography>
                <Typography variant="body2">
                  {new Date(decision.created_at).toLocaleDateString()}
                </Typography>
              </Box>

              <Box mt={1}>
                <Typography variant="caption" color="text.secondary" display="block">
                  Last Updated
                </Typography>
                <Typography variant="body2">
                  {new Date(decision.updated_at).toLocaleDateString()}
                </Typography>
              </Box>
            </CardContent>
          </Card>

          {decision.tags && decision.tags.length > 0 && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Tags
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Box display="flex" gap={0.5} flexWrap="wrap">
                  {decision.tags.map((tag, idx) => (
                    <Chip
                      key={idx}
                      label={tag}
                      size="small"
                      variant="outlined"
                    />
                  ))}
                </Box>
              </CardContent>
            </Card>
          )}

          {decision.references && decision.references.length > 0 && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  References
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <List dense>
                  {decision.references.map((reference, idx) => (
                    <ListItem key={idx} sx={{ pl: 0 }}>
                      <ListItemText
                        primary={
                          <Typography
                            variant="body2"
                            component="a"
                            href={reference}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{ color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                          >
                            {reference}
                          </Typography>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      {/* Dialog */}
      <DecisionFormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSuccess={() => {
          loadDecision()
          setDialogOpen(false)
        }}
        decision={decision}
      />
    </Container>
  )
}
