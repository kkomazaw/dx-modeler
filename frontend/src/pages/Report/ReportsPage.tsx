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
  Tabs,
  Tab,
  Paper,
} from '@mui/material'
import {
  Add as AddIcon,
  Download as DownloadIcon,
  MoreVert as MoreVertIcon,
  Description as DescriptionIcon,
  Schedule as ScheduleIcon,
  CalendarToday,
  Edit as EditIcon,
  Delete as DeleteIcon,
  PlayArrow as PlayArrowIcon,
} from '@mui/icons-material'
import { reportApi, scheduledReportApi } from '@/services/reportApi'
import type { Report, ScheduledReport, ReportStatus } from '@/types/report'
import { useAuthStore } from '@/store/auth/authStore'
import ReportFormDialog from '@/components/report/ReportFormDialog'
import ScheduledReportFormDialog from '@/components/report/ScheduledReportFormDialog'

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

const reportStatusColors: Record<ReportStatus, 'default' | 'primary' | 'success' | 'warning' | 'error'> = {
  pending: 'default',
  generating: 'primary',
  completed: 'success',
  failed: 'error',
  scheduled: 'info',
}

export default function ReportsPage() {
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [tabValue, setTabValue] = useState(0)
  const [reports, setReports] = useState<Report[]>([])
  const [scheduledReports, setScheduledReports] = useState<ScheduledReport[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [reportDialogOpen, setReportDialogOpen] = useState(false)
  const [scheduledDialogOpen, setScheduledDialogOpen] = useState(false)
  const [editingScheduledReport, setEditingScheduledReport] = useState<ScheduledReport | null>(null)

  const [reportAnchorEl, setReportAnchorEl] = useState<null | HTMLElement>(null)
  const [scheduledAnchorEl, setScheduledAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedReport, setSelectedReport] = useState<Report | null>(null)
  const [selectedScheduledReport, setSelectedScheduledReport] = useState<ScheduledReport | null>(null)

  useEffect(() => {
    if (organizationId) {
      if (tabValue === 0) {
        loadReports()
      } else {
        loadScheduledReports()
      }
    }
  }, [organizationId, tabValue])

  const loadReports = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await reportApi.listReports({ organization_id: organizationId })
      setReports(response.reports)
    } catch (err: any) {
      setError(err.message || 'Failed to load reports')
    } finally {
      setLoading(false)
    }
  }

  const loadScheduledReports = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await scheduledReportApi.listScheduledReports({ organization_id: organizationId })
      setScheduledReports(response.scheduled_reports)
    } catch (err: any) {
      setError(err.message || 'Failed to load scheduled reports')
    } finally {
      setLoading(false)
    }
  }

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue)
  }

  const handleReportMenuOpen = (event: React.MouseEvent<HTMLElement>, report: Report) => {
    event.stopPropagation()
    setReportAnchorEl(event.currentTarget)
    setSelectedReport(report)
  }

  const handleReportMenuClose = () => {
    setReportAnchorEl(null)
    setSelectedReport(null)
  }

  const handleScheduledMenuOpen = (event: React.MouseEvent<HTMLElement>, scheduled: ScheduledReport) => {
    event.stopPropagation()
    setScheduledAnchorEl(event.currentTarget)
    setSelectedScheduledReport(scheduled)
  }

  const handleScheduledMenuClose = () => {
    setScheduledAnchorEl(null)
    setSelectedScheduledReport(null)
  }

  const handleDownloadReport = async () => {
    if (selectedReport && selectedReport.status === 'completed') {
      try {
        const blob = await reportApi.downloadReport(selectedReport.id)
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `${selectedReport.name}.${selectedReport.format}`
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } catch (err: any) {
        setError(err.message || 'Failed to download report')
      }
    }
    handleReportMenuClose()
  }

  const handleDeleteReport = async () => {
    if (selectedReport && window.confirm(`Delete report "${selectedReport.name}"?`)) {
      try {
        await reportApi.deleteReport(selectedReport.id)
        await loadReports()
      } catch (err: any) {
        setError(err.message || 'Failed to delete report')
      }
    }
    handleReportMenuClose()
  }

  const handleScheduledEdit = () => {
    if (selectedScheduledReport) {
      setEditingScheduledReport(selectedScheduledReport)
      setScheduledDialogOpen(true)
    }
    handleScheduledMenuClose()
  }

  const handleScheduledDelete = async () => {
    if (selectedScheduledReport && window.confirm(`Delete scheduled report "${selectedScheduledReport.name}"?`)) {
      try {
        await scheduledReportApi.deleteScheduledReport(selectedScheduledReport.id)
        await loadScheduledReports()
      } catch (err: any) {
        setError(err.message || 'Failed to delete scheduled report')
      }
    }
    handleScheduledMenuClose()
  }

  const handleToggleScheduled = async () => {
    if (selectedScheduledReport) {
      try {
        await scheduledReportApi.updateScheduledReport(selectedScheduledReport.id, {
          is_active: !selectedScheduledReport.is_active,
        })
        await loadScheduledReports()
      } catch (err: any) {
        setError(err.message || 'Failed to update scheduled report')
      }
    }
    handleScheduledMenuClose()
  }

  if (loading && reports.length === 0 && scheduledReports.length === 0) {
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
            Reports & Export
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              if (tabValue === 0) {
                setReportDialogOpen(true)
              } else {
                setEditingScheduledReport(null)
                setScheduledDialogOpen(true)
              }
            }}
          >
            {tabValue === 0 ? 'Generate Report' : 'Schedule Report'}
          </Button>
        </Box>
        <Typography variant="body1" color="text.secondary">
          Generate, schedule, and export reports
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label={`Generated Reports (${reports.length})`} />
          <Tab label={`Scheduled Reports (${scheduledReports.length})`} />
        </Tabs>
      </Box>

      {/* Generated Reports Tab */}
      <TabPanel value={tabValue} index={0}>
        {reports.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <DescriptionIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No reports generated yet
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={2}>
              Generate reports to analyze your organization's performance
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setReportDialogOpen(true)}
            >
              Generate Report
            </Button>
          </Paper>
        ) : (
          <Grid container spacing={3}>
            {reports.map((report) => (
              <Grid item xs={12} md={6} lg={4} key={report.id}>
                <Card>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Box display="flex" alignItems="center" gap={1} flexGrow={1}>
                        <DescriptionIcon color="primary" />
                        <Typography variant="h6">{report.name}</Typography>
                      </Box>
                      <IconButton size="small" onClick={(e) => handleReportMenuOpen(e, report)}>
                        <MoreVertIcon />
                      </IconButton>
                    </Box>

                    {report.description && (
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {report.description}
                      </Typography>
                    )}

                    <Box display="flex" gap={0.5} flexWrap="wrap" mb={2}>
                      <Chip
                        label={report.report_type.replace(/_/g, ' ')}
                        size="small"
                        variant="outlined"
                        sx={{ textTransform: 'capitalize' }}
                      />
                      <Chip
                        label={report.format.toUpperCase()}
                        size="small"
                        variant="outlined"
                      />
                      <Chip
                        label={report.status.replace(/_/g, ' ')}
                        size="small"
                        color={reportStatusColors[report.status]}
                      />
                    </Box>

                    {report.generated_at && (
                      <Box display="flex" alignItems="center" gap={0.5} mb={1}>
                        <CalendarToday fontSize="small" sx={{ fontSize: '1rem' }} />
                        <Typography variant="caption" color="text.secondary">
                          {new Date(report.generated_at).toLocaleString()}
                        </Typography>
                      </Box>
                    )}

                    {report.file_size && (
                      <Typography variant="caption" color="text.secondary" display="block">
                        Size: {(report.file_size / 1024).toFixed(2)} KB
                      </Typography>
                    )}

                    {report.error_message && (
                      <Alert severity="error" sx={{ mt: 1 }}>
                        {report.error_message}
                      </Alert>
                    )}

                    {report.status === 'completed' && (
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<DownloadIcon />}
                        fullWidth
                        sx={{ mt: 2 }}
                        onClick={() => {
                          setSelectedReport(report)
                          handleDownloadReport()
                        }}
                      >
                        Download
                      </Button>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </TabPanel>

      {/* Scheduled Reports Tab */}
      <TabPanel value={tabValue} index={1}>
        {scheduledReports.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <ScheduleIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No scheduled reports yet
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={2}>
              Schedule reports to be generated and sent automatically
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setEditingScheduledReport(null)
                setScheduledDialogOpen(true)
              }}
            >
              Schedule Report
            </Button>
          </Paper>
        ) : (
          <Grid container spacing={3}>
            {scheduledReports.map((scheduled) => (
              <Grid item xs={12} md={6} lg={4} key={scheduled.id}>
                <Card>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                      <Box display="flex" alignItems="center" gap={1} flexGrow={1}>
                        <ScheduleIcon color="primary" />
                        <Typography variant="h6">{scheduled.name}</Typography>
                      </Box>
                      <IconButton size="small" onClick={(e) => handleScheduledMenuOpen(e, scheduled)}>
                        <MoreVertIcon />
                      </IconButton>
                    </Box>

                    {scheduled.description && (
                      <Typography variant="body2" color="text.secondary" paragraph>
                        {scheduled.description}
                      </Typography>
                    )}

                    <Box display="flex" gap={0.5} flexWrap="wrap" mb={2}>
                      <Chip
                        label={scheduled.frequency.toUpperCase()}
                        size="small"
                        variant="outlined"
                      />
                      <Chip
                        label={scheduled.format.toUpperCase()}
                        size="small"
                        variant="outlined"
                      />
                      <Chip
                        label={scheduled.is_active ? 'Active' : 'Inactive'}
                        size="small"
                        color={scheduled.is_active ? 'success' : 'default'}
                      />
                    </Box>

                    {scheduled.template_name && (
                      <Typography variant="caption" color="text.secondary" display="block" mb={1}>
                        Template: {scheduled.template_name}
                      </Typography>
                    )}

                    {scheduled.next_run_date && (
                      <Box display="flex" alignItems="center" gap={0.5} mb={1}>
                        <CalendarToday fontSize="small" sx={{ fontSize: '1rem' }} />
                        <Typography variant="caption" color="text.secondary">
                          Next run: {new Date(scheduled.next_run_date).toLocaleString()}
                        </Typography>
                      </Box>
                    )}

                    {scheduled.last_run_date && (
                      <Typography variant="caption" color="text.secondary" display="block">
                        Last run: {new Date(scheduled.last_run_date).toLocaleString()}
                      </Typography>
                    )}

                    {scheduled.recipients && scheduled.recipients.length > 0 && (
                      <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                        Recipients: {scheduled.recipients.length}
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </TabPanel>

      {/* Report Menu */}
      <Menu anchorEl={reportAnchorEl} open={Boolean(reportAnchorEl)} onClose={handleReportMenuClose}>
        <MenuItem onClick={handleDownloadReport} disabled={selectedReport?.status !== 'completed'}>
          <DownloadIcon fontSize="small" sx={{ mr: 1 }} />
          Download
        </MenuItem>
        <MenuItem onClick={handleDeleteReport}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* Scheduled Report Menu */}
      <Menu anchorEl={scheduledAnchorEl} open={Boolean(scheduledAnchorEl)} onClose={handleScheduledMenuClose}>
        <MenuItem onClick={handleScheduledEdit}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={handleToggleScheduled}>
          <PlayArrowIcon fontSize="small" sx={{ mr: 1 }} />
          {selectedScheduledReport?.is_active ? 'Deactivate' : 'Activate'}
        </MenuItem>
        <MenuItem onClick={handleScheduledDelete}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* Dialogs */}
      <ReportFormDialog
        open={reportDialogOpen}
        onClose={() => setReportDialogOpen(false)}
        onSuccess={() => {
          loadReports()
          setReportDialogOpen(false)
        }}
      />

      <ScheduledReportFormDialog
        open={scheduledDialogOpen}
        onClose={() => {
          setScheduledDialogOpen(false)
          setEditingScheduledReport(null)
        }}
        onSuccess={() => {
          loadScheduledReports()
          setScheduledDialogOpen(false)
          setEditingScheduledReport(null)
        }}
        scheduledReport={editingScheduledReport}
      />
    </Container>
  )
}
