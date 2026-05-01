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
  SelectChangeEvent,
  Avatar,
  AvatarGroup,
} from '@mui/material'
import {
  Add as AddIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  People as PeopleIcon,
} from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { teamApi } from '@/services/teamApi'
import type { Team, TeamType } from '@/types/team'
import { useAuthStore } from '@/store/auth/authStore'
import TeamFormDialog from '@/components/team/TeamFormDialog'

const teamTypeColors: Record<TeamType, string> = {
  product: '#1976d2',
  engineering: '#388e3c',
  design: '#f57c00',
  data: '#9c27b0',
  platform: '#0288d1',
  cross_functional: '#d32f2f',
}

const teamTypeLabels: Record<TeamType, string> = {
  product: 'Product',
  engineering: 'Engineering',
  design: 'Design',
  data: 'Data',
  platform: 'Platform',
  cross_functional: 'Cross-Functional',
}

export default function TeamsPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const organizationId = user?.organization_id || ''

  const [teams, setTeams] = useState<Team[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTeam, setEditingTeam] = useState<Team | null>(null)

  const [filterType, setFilterType] = useState<string>('all')

  useEffect(() => {
    if (organizationId) {
      loadTeams()
    }
  }, [organizationId, filterType])

  const loadTeams = async () => {
    try {
      setLoading(true)
      setError(null)

      const params: any = {
        organization_id: organizationId,
      }

      if (filterType !== 'all') {
        params.type = filterType
      }

      const response = await teamApi.listTeams(params)
      setTeams(response.teams)
    } catch (err: any) {
      setError(err.message || 'Failed to load teams')
    } finally {
      setLoading(false)
    }
  }

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, team: Team) => {
    event.stopPropagation()
    setAnchorEl(event.currentTarget)
    setSelectedTeam(team)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedTeam(null)
  }

  const handleView = () => {
    if (selectedTeam) {
      navigate(`/teams/${selectedTeam.id}`)
    }
    handleMenuClose()
  }

  const handleEdit = () => {
    if (selectedTeam) {
      setEditingTeam(selectedTeam)
      setDialogOpen(true)
    }
    handleMenuClose()
  }

  const handleDelete = async () => {
    if (selectedTeam && window.confirm(`Delete team "${selectedTeam.name}"?`)) {
      try {
        await teamApi.deleteTeam(selectedTeam.id)
        await loadTeams()
      } catch (err: any) {
        setError(err.message || 'Failed to delete team')
      }
    }
    handleMenuClose()
  }

  const handleCreate = () => {
    setEditingTeam(null)
    setDialogOpen(true)
  }

  const handleTypeChange = (event: SelectChangeEvent) => {
    setFilterType(event.target.value)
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
            Teams
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleCreate}
          >
            New Team
          </Button>
        </Box>
        <Typography variant="body1" color="text.secondary">
          Manage your organization's teams and team members.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ mb: 3 }}>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth size="small">
              <InputLabel>Team Type</InputLabel>
              <Select
                value={filterType}
                label="Team Type"
                onChange={handleTypeChange}
              >
                <MenuItem value="all">All Types</MenuItem>
                <MenuItem value="product">Product</MenuItem>
                <MenuItem value="engineering">Engineering</MenuItem>
                <MenuItem value="design">Design</MenuItem>
                <MenuItem value="data">Data</MenuItem>
                <MenuItem value="platform">Platform</MenuItem>
                <MenuItem value="cross_functional">Cross-Functional</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Box>

      {teams.length === 0 ? (
        <Card>
          <CardContent>
            <Box textAlign="center" py={4}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No teams yet
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Get started by creating your first team
              </Typography>
              <Button variant="contained" startIcon={<AddIcon />} onClick={handleCreate}>
                Create Team
              </Button>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {teams.map((team) => (
            <Grid item xs={12} md={6} lg={4} key={team.id}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  '&:hover': { boxShadow: 3, cursor: 'pointer' },
                  transition: 'box-shadow 0.2s',
                  borderLeft: 4,
                  borderColor: teamTypeColors[team.type],
                }}
                onClick={() => navigate(`/teams/${team.id}`)}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                    <Box display="flex" alignItems="center" gap={1} flexGrow={1}>
                      <PeopleIcon sx={{ color: teamTypeColors[team.type] }} />
                      <Typography variant="h6" component="h2">
                        {team.name}
                      </Typography>
                    </Box>
                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, team)}
                    >
                      <MoreVertIcon />
                    </IconButton>
                  </Box>

                  {team.description && (
                    <Typography variant="body2" color="text.secondary" paragraph>
                      {team.description}
                    </Typography>
                  )}

                  <Box mb={2}>
                    <Chip
                      label={teamTypeLabels[team.type]}
                      size="small"
                      sx={{
                        bgcolor: teamTypeColors[team.type],
                        color: 'white',
                      }}
                    />
                  </Box>

                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="body2" color="text.secondary">
                      {team.member_count || 0} member{(team.member_count || 0) !== 1 ? 's' : ''}
                    </Typography>
                    {team.members && team.members.length > 0 && (
                      <AvatarGroup max={4} sx={{ '& .MuiAvatar-root': { width: 32, height: 32, fontSize: '0.875rem' } }}>
                        {team.members.slice(0, 4).map((member) => (
                          <Avatar
                            key={member.id}
                            alt={member.name}
                            src={member.avatar_url}
                          >
                            {member.name.charAt(0).toUpperCase()}
                          </Avatar>
                        ))}
                      </AvatarGroup>
                    )}
                  </Box>

                  {team.focus_areas && team.focus_areas.length > 0 && (
                    <Box>
                      <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                        Focus Areas:
                      </Typography>
                      <Box display="flex" gap={0.5} flexWrap="wrap">
                        {team.focus_areas.slice(0, 3).map((area, index) => (
                          <Chip
                            key={index}
                            label={area}
                            size="small"
                            variant="outlined"
                            sx={{ height: 20, fontSize: '0.7rem' }}
                          />
                        ))}
                        {team.focus_areas.length > 3 && (
                          <Chip
                            label={`+${team.focus_areas.length - 3}`}
                            size="small"
                            variant="outlined"
                            sx={{ height: 20, fontSize: '0.7rem' }}
                          />
                        )}
                      </Box>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleView}>
          <ViewIcon fontSize="small" sx={{ mr: 1 }} />
          View
        </MenuItem>
        <MenuItem onClick={handleEdit}>
          <EditIcon fontSize="small" sx={{ mr: 1 }} />
          Edit
        </MenuItem>
        <MenuItem onClick={handleDelete}>
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} />
          Delete
        </MenuItem>
      </Menu>

      <TeamFormDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false)
          setEditingTeam(null)
        }}
        onSuccess={() => {
          loadTeams()
          setDialogOpen(false)
          setEditingTeam(null)
        }}
        team={editingTeam}
      />
    </Container>
  )
}
