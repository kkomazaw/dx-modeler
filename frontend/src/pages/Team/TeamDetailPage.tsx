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
  ListItemAvatar,
  Avatar,
  IconButton,
} from '@mui/material'
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  People as PeopleIcon,
  Email as EmailIcon,
} from '@mui/icons-material'
import { teamApi, memberApi } from '@/services/teamApi'
import type { Team, Member, TeamType } from '@/types/team'
import TeamFormDialog from '@/components/team/TeamFormDialog'
import MemberFormDialog from '@/components/team/MemberFormDialog'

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

export default function TeamDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [team, setTeam] = useState<Team | null>(null)
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [memberDialogOpen, setMemberDialogOpen] = useState(false)
  const [editingMember, setEditingMember] = useState<Member | null>(null)

  useEffect(() => {
    if (id) {
      loadTeam()
      loadMembers()
    }
  }, [id])

  const loadTeam = async () => {
    if (!id) return

    try {
      setLoading(true)
      setError(null)
      const data = await teamApi.getTeam(id)
      setTeam(data)
    } catch (err: any) {
      setError(err.message || 'Failed to load team')
    } finally {
      setLoading(false)
    }
  }

  const loadMembers = async () => {
    if (!id) return

    try {
      const response = await memberApi.listMembers({ team_id: id })
      setMembers(response.members)
    } catch (err: any) {
      console.error('Failed to load members:', err)
    }
  }

  const handleDelete = async () => {
    if (!team) return

    if (window.confirm(`Delete team "${team.name}"?`)) {
      try {
        await teamApi.deleteTeam(team.id)
        navigate('/teams')
      } catch (err: any) {
        setError(err.message || 'Failed to delete team')
      }
    }
  }

  const handleDeleteMember = async (memberId: string, memberName: string) => {
    if (window.confirm(`Remove ${memberName} from the team?`)) {
      try {
        await memberApi.deleteMember(memberId)
        await loadMembers()
        await loadTeam()
      } catch (err: any) {
        setError(err.message || 'Failed to remove member')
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

  if (error || !team) {
    return (
      <Container maxWidth="xl">
        <Alert severity="error" sx={{ mt: 2 }}>
          {error || 'Team not found'}
        </Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/teams')}
          sx={{ mt: 2 }}
        >
          Back to Teams
        </Button>
      </Container>
    )
  }

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/teams')}
          sx={{ mb: 2 }}
        >
          Back to Teams
        </Button>

        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Box display="flex" alignItems="center" gap={2} mb={1}>
              <PeopleIcon fontSize="large" sx={{ color: teamTypeColors[team.type] }} />
              <Typography variant="h4" component="h1">
                {team.name}
              </Typography>
            </Box>
            <Box sx={{ mb: 2 }}>
              <Chip
                label={teamTypeLabels[team.type]}
                size="small"
                sx={{
                  bgcolor: teamTypeColors[team.type],
                  color: 'white',
                }}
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
          {team.description && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Description
                </Typography>
                <Typography variant="body1" paragraph>
                  {team.description}
                </Typography>
              </CardContent>
            </Card>
          )}

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">
                  Team Members ({members.length})
                </Typography>
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setEditingMember(null)
                    setMemberDialogOpen(true)
                  }}
                >
                  Add Member
                </Button>
              </Box>

              {members.length === 0 ? (
                <Box textAlign="center" py={4}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    No members yet
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Add team members to start building your team
                  </Typography>
                </Box>
              ) : (
                <List>
                  {members.map((member, index) => (
                    <Box key={member.id}>
                      {index > 0 && <Divider />}
                      <ListItem
                        sx={{ px: 0, py: 2 }}
                        secondaryAction={
                          <Box>
                            <IconButton
                              onClick={() => {
                                setEditingMember(member)
                                setMemberDialogOpen(true)
                              }}
                            >
                              <EditIcon />
                            </IconButton>
                            <IconButton
                              edge="end"
                              onClick={() => handleDeleteMember(member.id, member.name)}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Box>
                        }
                      >
                        <ListItemAvatar>
                          <Avatar
                            alt={member.name}
                            src={member.avatar_url}
                            sx={{ width: 56, height: 56 }}
                          >
                            {member.name.charAt(0).toUpperCase()}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Box>
                              <Typography variant="subtitle1" gutterBottom>
                                {member.name}
                              </Typography>
                              <Chip
                                label={member.role.replace('_', ' ')}
                                size="small"
                                sx={{ mr: 1 }}
                              />
                              {member.capacity !== undefined && (
                                <Chip
                                  label={`${member.capacity}% capacity`}
                                  size="small"
                                  variant="outlined"
                                />
                              )}
                            </Box>
                          }
                          secondary={
                            <Box sx={{ mt: 1 }}>
                              <Box display="flex" alignItems="center" gap={0.5} mb={0.5}>
                                <EmailIcon fontSize="small" sx={{ fontSize: '0.875rem' }} />
                                <Typography variant="body2" color="text.secondary">
                                  {member.email}
                                </Typography>
                              </Box>
                              {member.skills && member.skills.length > 0 && (
                                <Box display="flex" gap={0.5} flexWrap="wrap" mt={1}>
                                  {member.skills.map((skill, idx) => (
                                    <Chip
                                      key={idx}
                                      label={skill}
                                      size="small"
                                      variant="outlined"
                                      sx={{ height: 20, fontSize: '0.7rem' }}
                                    />
                                  ))}
                                </Box>
                              )}
                            </Box>
                          }
                        />
                      </ListItem>
                    </Box>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>

          {team.focus_areas && team.focus_areas.length > 0 && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Focus Areas
                </Typography>
                <Box display="flex" gap={1} flexWrap="wrap">
                  {team.focus_areas.map((area, index) => (
                    <Chip
                      key={index}
                      label={area}
                      variant="outlined"
                    />
                  ))}
                </Box>
              </CardContent>
            </Card>
          )}
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Team Information
            </Typography>
            <Divider sx={{ my: 1 }} />

            <Box mb={2}>
              <Typography variant="caption" color="text.secondary">
                Team Type
              </Typography>
              <Typography variant="body2" sx={{ color: teamTypeColors[team.type] }}>
                {teamTypeLabels[team.type]}
              </Typography>
            </Box>

            <Box mb={2}>
              <Typography variant="caption" color="text.secondary">
                Total Members
              </Typography>
              <Typography variant="body2">
                {members.length}
              </Typography>
            </Box>

            {team.lead_id && (
              <Box mb={2}>
                <Typography variant="caption" color="text.secondary">
                  Team Lead
                </Typography>
                <Typography variant="body2">
                  {members.find(m => m.id === team.lead_id)?.name || 'Unknown'}
                </Typography>
              </Box>
            )}

            <Box mb={2}>
              <Typography variant="caption" color="text.secondary">
                Created
              </Typography>
              <Typography variant="body2">
                {new Date(team.created_at).toLocaleDateString()}
              </Typography>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary">
                Last Updated
              </Typography>
              <Typography variant="body2">
                {new Date(team.updated_at).toLocaleDateString()}
              </Typography>
            </Box>
          </Paper>

          {team.active_initiatives && team.active_initiatives.length > 0 && (
            <Paper sx={{ p: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Active Initiatives
              </Typography>
              <Divider sx={{ my: 1 }} />
              <Typography variant="body2">
                {team.active_initiatives.length} initiative{team.active_initiatives.length !== 1 ? 's' : ''}
              </Typography>
            </Paper>
          )}
        </Grid>
      </Grid>

      <TeamFormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSuccess={() => {
          loadTeam()
          setDialogOpen(false)
        }}
        team={team}
      />

      <MemberFormDialog
        open={memberDialogOpen}
        onClose={() => {
          setMemberDialogOpen(false)
          setEditingMember(null)
        }}
        onSuccess={() => {
          loadMembers()
          loadTeam()
          setMemberDialogOpen(false)
          setEditingMember(null)
        }}
        teamId={team.id}
        member={editingMember}
      />
    </Container>
  )
}
