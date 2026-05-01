import { useState, useEffect } from 'react'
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
  Menu,
  MenuItem,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  Tabs,
  Tab,
} from '@mui/material'
import {
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  BugReport as BugIcon,
  Warning as RiskIcon,
  Block as BlockerIcon,
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { issueApi, riskApi } from '@/services/issueApi'
import type { Issue, IssueStatus, IssueSeverity, Risk, RiskLevel, RiskStatus } from '@/types/issue'
import { useAuthStore } from '@/store/auth/authStore'
import IssueFormDialog from '@/components/issue/IssueFormDialog'
import RiskFormDialog from '@/components/issue/RiskFormDialog'

const issueStatusColors: Record<IssueStatus, 'default' | 'primary' | 'success' | 'error' | 'info'> = {
  open: 'error',
  in_progress: 'primary',
  resolved: 'success',
  closed: 'default',
  wont_fix: 'info',
}

const issueSeverityColors: Record<IssueSeverity, 'default' | 'info' | 'warning' | 'error'> = {
  low: 'default',
  medium: 'info',
  high: 'warning',
  critical: 'error',
}

const riskLevelColors: Record<RiskLevel, 'default' | 'info' | 'warning' | 'error'> = {
  low: 'default',
  medium: 'info',
  high: 'warning',
  critical: 'error',
}

const riskStatusColors: Record<RiskStatus, 'default' | 'primary' | 'warning' | 'success' | 'error' | 'info'> = {
  identified: 'default',
  assessing: 'info',
  mitigating: 'primary',
  monitoring: 'warning',
  occurred: 'error',
  closed: 'success',
}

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

export default function IssuesPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [tabValue, setTabValue] = useState(0)
  const [issues, setIssues] = useState<Issue[]>([])
  const [risks, setRisks] = useState<Risk[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [issueAnchorEl, setIssueAnchorEl] = useState<null | HTMLElement>(null)
  const [riskAnchorEl, setRiskAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null)
  const [selectedRisk, setSelectedRisk] = useState<Risk | null>(null)

  const [issueDialogOpen, setIssueDialogOpen] = useState(false)
  const [riskDialogOpen, setRiskDialogOpen] = useState(false)
  const [editingIssue, setEditingIssue] = useState<Issue | null>(null)
  const [editingRisk, setEditingRisk] = useState<Risk | null>(null)

  const [filterIssueStatus, setFilterIssueStatus] = useState<string>('all')
  const [filterIssueSeverity, setFilterIssueSeverity] = useState<string>('all')
  const [filterRiskLevel, setFilterRiskLevel] = useState<string>('all')
  const [filterRiskStatus, setFilterRiskStatus] = useState<string>('all')

  useEffect(() => {
    if (organizationId) {
      if (tabValue === 0) {
        loadIssues()
      } else {
        loadRisks()
      }
    }
  }, [organizationId, tabValue, filterIssueStatus, filterIssueSeverity, filterRiskLevel, filterRiskStatus])

  const loadIssues = async () => {
    try {
      setLoading(true)
      setError(null)

      const params: any = {
        organization_id: organizationId,
      }

      if (filterIssueStatus !== 'all') {
        params.status = filterIssueStatus
      }

      if (filterIssueSeverity !== 'all') {
        params.severity = filterIssueSeverity
      }

      const response = await issueApi.listIssues(params)
      setIssues(response.issues)
    } catch (err: any) {
      setError(err.message || 'Failed to load issues')
    } finally {
      setLoading(false)
    }
  }

  const loadRisks = async () => {
    try {
      setLoading(true)
      setError(null)

      const params: any = {
        organization_id: organizationId,
      }

      if (filterRiskLevel !== 'all') {
        params.level = filterRiskLevel
      }

      if (filterRiskStatus !== 'all') {
        params.status = filterRiskStatus
      }

      const response = await riskApi.listRisks(params)
      setRisks(response.risks)
    } catch (err: any) {
      setError(err.message || 'Failed to load risks')
    } finally {
      setLoading(false)
    }
  }

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue)
  }

  // Issue handlers
  const handleIssueMenuOpen = (event: React.MouseEvent<HTMLElement>, issue: Issue) => {
    event.stopPropagation()
    setIssueAnchorEl(event.currentTarget)
    setSelectedIssue(issue)
  }

  const handleIssueMenuClose = () => {
    setIssueAnchorEl(null)
    setSelectedIssue(null)
  }

  const handleIssueEdit = () => {
    if (selectedIssue) {
      setEditingIssue(selectedIssue)
      setIssueDialogOpen(true)
    }
    handleIssueMenuClose()
  }

  const handleIssueDelete = async () => {
    if (selectedIssue && window.confirm(`Delete issue "${selectedIssue.title}"?`)) {
      try {
        await issueApi.deleteIssue(selectedIssue.id)
        await loadIssues()
      } catch (err: any) {
        setError(err.message || 'Failed to delete issue')
      }
    }
    handleIssueMenuClose()
  }

  // Risk handlers
  const handleRiskMenuOpen = (event: React.MouseEvent<HTMLElement>, risk: Risk) => {
    event.stopPropagation()
    setRiskAnchorEl(event.currentTarget)
    setSelectedRisk(risk)
  }

  const handleRiskMenuClose = () => {
    setRiskAnchorEl(null)
    setSelectedRisk(null)
  }

  const handleRiskEdit = () => {
    if (selectedRisk) {
      setEditingRisk(selectedRisk)
      setRiskDialogOpen(true)
    }
    handleRiskMenuClose()
  }

  const handleRiskDelete = async () => {
    if (selectedRisk && window.confirm(`Delete risk "${selectedRisk.title}"?`)) {
      try {
        await riskApi.deleteRisk(selectedRisk.id)
        await loadRisks()
      } catch (err: any) {
        setError(err.message || 'Failed to delete risk')
      }
    }
    handleRiskMenuClose()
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

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h4" component="h1">
            Issues & Risks
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              if (tabValue === 0) {
                setEditingIssue(null)
                setIssueDialogOpen(true)
              } else {
                setEditingRisk(null)
                setRiskDialogOpen(true)
              }
            }}
          >
            {tabValue === 0 ? 'New Issue' : 'New Risk'}
          </Button>
        </Box>
        <Typography variant="body1" color="text.secondary">
          Track and manage project issues, blockers, and risks.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label={`Issues (${issues.length})`} />
          <Tab label={`Risks (${risks.length})`} />
        </Tabs>
      </Box>

      <TabPanel value={tabValue} index={0}>
        <Box sx={{ mb: 3 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Severity</InputLabel>
                <Select
                  value={filterIssueSeverity}
                  label="Severity"
                  onChange={(e) => setFilterIssueSeverity(e.target.value)}
                >
                  <MenuItem value="all">All Severities</MenuItem>
                  <MenuItem value="low">Low</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                  <MenuItem value="critical">Critical</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={filterIssueStatus}
                  label="Status"
                  onChange={(e) => setFilterIssueStatus(e.target.value)}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="open">Open</MenuItem>
                  <MenuItem value="in_progress">In Progress</MenuItem>
                  <MenuItem value="resolved">Resolved</MenuItem>
                  <MenuItem value="closed">Closed</MenuItem>
                  <MenuItem value="wont_fix">Won't Fix</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>

        {issues.length === 0 ? (
          <Card>
            <CardContent>
              <Box textAlign="center" py={4}>
                <BugIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No issues yet
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={2}>
                  Track bugs, blockers, and other project issues
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setEditingIssue(null)
                    setIssueDialogOpen(true)
                  }}
                >
                  Create Issue
                </Button>
              </Box>
            </CardContent>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {issues.map((issue) => (
              <Grid item xs={12} md={6} key={issue.id}>
                <Card sx={{ '&:hover': { boxShadow: 2 } }}>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Box display="flex" alignItems="center" gap={1} flexGrow={1}>
                        {issue.type === 'blocker' ? (
                          <BlockerIcon color="error" />
                        ) : (
                          <BugIcon color="primary" />
                        )}
                        <Typography variant="h6">
                          {issue.title}
                        </Typography>
                      </Box>
                      <IconButton size="small" onClick={(e) => handleIssueMenuOpen(e, issue)}>
                        <MoreVertIcon />
                      </IconButton>
                    </Box>

                    <Typography variant="body2" color="text.secondary" paragraph>
                      {issue.description}
                    </Typography>

                    <Box display="flex" gap={0.5} flexWrap="wrap" mb={1}>
                      <Chip
                        label={issue.type.replace('_', ' ')}
                        size="small"
                        variant="outlined"
                      />
                      <Chip
                        label={issue.severity}
                        color={issueSeverityColors[issue.severity]}
                        size="small"
                      />
                      <Chip
                        label={issue.status.replace('_', ' ')}
                        color={issueStatusColors[issue.status]}
                        size="small"
                      />
                    </Box>

                    {issue.assignee && (
                      <Typography variant="caption" color="text.secondary" display="block">
                        Assignee: {issue.assignee}
                      </Typography>
                    )}

                    {issue.reporter && (
                      <Typography variant="caption" color="text.secondary" display="block">
                        Reporter: {issue.reporter}
                      </Typography>
                    )}

                    <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                      Reported: {new Date(issue.reported_date).toLocaleDateString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <Box sx={{ mb: 3 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Risk Level</InputLabel>
                <Select
                  value={filterRiskLevel}
                  label="Risk Level"
                  onChange={(e) => setFilterRiskLevel(e.target.value)}
                >
                  <MenuItem value="all">All Levels</MenuItem>
                  <MenuItem value="low">Low</MenuItem>
                  <MenuItem value="medium">Medium</MenuItem>
                  <MenuItem value="high">High</MenuItem>
                  <MenuItem value="critical">Critical</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select
                  value={filterRiskStatus}
                  label="Status"
                  onChange={(e) => setFilterRiskStatus(e.target.value)}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  <MenuItem value="identified">Identified</MenuItem>
                  <MenuItem value="assessing">Assessing</MenuItem>
                  <MenuItem value="mitigating">Mitigating</MenuItem>
                  <MenuItem value="monitoring">Monitoring</MenuItem>
                  <MenuItem value="occurred">Occurred</MenuItem>
                  <MenuItem value="closed">Closed</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>

        {risks.length === 0 ? (
          <Card>
            <CardContent>
              <Box textAlign="center" py={4}>
                <RiskIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No risks yet
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={2}>
                  Identify and manage project risks proactively
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setEditingRisk(null)
                    setRiskDialogOpen(true)
                  }}
                >
                  Create Risk
                </Button>
              </Box>
            </CardContent>
          </Card>
        ) : (
          <Grid container spacing={3}>
            {risks.map((risk) => (
              <Grid item xs={12} md={6} key={risk.id}>
                <Card sx={{ '&:hover': { boxShadow: 2 } }}>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Box display="flex" alignItems="center" gap={1} flexGrow={1}>
                        <RiskIcon color="warning" />
                        <Typography variant="h6">
                          {risk.title}
                        </Typography>
                      </Box>
                      <IconButton size="small" onClick={(e) => handleRiskMenuOpen(e, risk)}>
                        <MoreVertIcon />
                      </IconButton>
                    </Box>

                    <Typography variant="body2" color="text.secondary" paragraph>
                      {risk.description}
                    </Typography>

                    <Box display="flex" gap={0.5} flexWrap="wrap" mb={1}>
                      <Chip
                        label={risk.category.replace('_', ' ')}
                        size="small"
                        variant="outlined"
                      />
                      <Chip
                        label={risk.level}
                        color={riskLevelColors[risk.level]}
                        size="small"
                      />
                      <Chip
                        label={risk.status.replace('_', ' ')}
                        color={riskStatusColors[risk.status]}
                        size="small"
                      />
                    </Box>

                    {(risk.probability !== undefined || risk.impact_score !== undefined) && (
                      <Box display="flex" gap={2} mt={1}>
                        {risk.probability !== undefined && (
                          <Typography variant="caption" color="text.secondary">
                            Probability: {risk.probability}%
                          </Typography>
                        )}
                        {risk.impact_score !== undefined && (
                          <Typography variant="caption" color="text.secondary">
                            Impact: {risk.impact_score}%
                          </Typography>
                        )}
                      </Box>
                    )}

                    {risk.owner && (
                      <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                        Owner: {risk.owner}
                      </Typography>
                    )}

                    <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                      Identified: {new Date(risk.identified_date).toLocaleDateString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </TabPanel>

      {/* Issue Menu */}
      <Menu anchorEl={issueAnchorEl} open={Boolean(issueAnchorEl)} onClose={handleIssueMenuClose}>
        <MenuItem onClick={handleIssueEdit}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={handleIssueDelete}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* Risk Menu */}
      <Menu anchorEl={riskAnchorEl} open={Boolean(riskAnchorEl)} onClose={handleRiskMenuClose}>
        <MenuItem onClick={handleRiskEdit}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={handleRiskDelete}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* Dialogs */}
      <IssueFormDialog
        open={issueDialogOpen}
        onClose={() => {
          setIssueDialogOpen(false)
          setEditingIssue(null)
        }}
        onSuccess={() => {
          loadIssues()
          setIssueDialogOpen(false)
          setEditingIssue(null)
        }}
        issue={editingIssue}
      />

      <RiskFormDialog
        open={riskDialogOpen}
        onClose={() => {
          setRiskDialogOpen(false)
          setEditingRisk(null)
        }}
        onSuccess={() => {
          loadRisks()
          setRiskDialogOpen(false)
          setEditingRisk(null)
        }}
        risk={editingRisk}
      />
    </Container>
  )
}
