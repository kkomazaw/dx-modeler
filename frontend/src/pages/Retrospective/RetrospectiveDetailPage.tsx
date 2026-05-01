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
  IconButton,
  Tabs,
  Tab,
} from '@mui/material'
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  ThumbUp as ThumbUpIcon,
  EmojiEvents as RetroIcon,
} from '@mui/icons-material'
import { retrospectiveApi, retroItemApi } from '@/services/retrospectiveApi'
import type { Retrospective, RetroItem, RetrospectiveStatus, RetroItemType, ActionItemStatus } from '@/types/retrospective'
import RetrospectiveFormDialog from '@/components/retrospective/RetrospectiveFormDialog'
import RetroItemFormDialog from '@/components/retrospective/RetroItemFormDialog'

const statusColors: Record<RetrospectiveStatus, 'default' | 'primary' | 'success' | 'error'> = {
  planned: 'default',
  in_progress: 'primary',
  completed: 'success',
  cancelled: 'error',
}

const actionStatusColors: Record<ActionItemStatus, 'default' | 'primary' | 'success' | 'warning'> = {
  todo: 'default',
  in_progress: 'primary',
  done: 'success',
  wont_do: 'warning',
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
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  )
}

export default function RetrospectiveDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [retrospective, setRetrospective] = useState<Retrospective | null>(null)
  const [items, setItems] = useState<RetroItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [itemDialogOpen, setItemDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<RetroItem | null>(null)
  const [newItemType, setNewItemType] = useState<RetroItemType>('went_well')
  const [tabValue, setTabValue] = useState(0)

  useEffect(() => {
    if (id) {
      loadRetrospective()
      loadItems()
    }
  }, [id])

  const loadRetrospective = async () => {
    if (!id) return

    try {
      setLoading(true)
      setError(null)
      const data = await retrospectiveApi.getRetrospective(id)
      setRetrospective(data)
    } catch (err: any) {
      setError(err.message || 'Failed to load retrospective')
    } finally {
      setLoading(false)
    }
  }

  const loadItems = async () => {
    if (!id) return

    try {
      const response = await retroItemApi.listRetroItems({ retrospective_id: id })
      setItems(response.items)
    } catch (err: any) {
      console.error('Failed to load items:', err)
    }
  }

  const handleDelete = async () => {
    if (!retrospective) return

    if (window.confirm(`Delete retrospective "${retrospective.title}"?`)) {
      try {
        await retrospectiveApi.deleteRetrospective(retrospective.id)
        navigate('/retrospectives')
      } catch (err: any) {
        setError(err.message || 'Failed to delete retrospective')
      }
    }
  }

  const handleDeleteItem = async (itemId: string) => {
    if (window.confirm('Delete this item?')) {
      try {
        await retroItemApi.deleteRetroItem(itemId)
        await loadItems()
      } catch (err: any) {
        setError(err.message || 'Failed to delete item')
      }
    }
  }

  const handleVote = async (itemId: string) => {
    try {
      await retroItemApi.voteRetroItem(itemId)
      await loadItems()
    } catch (err: any) {
      setError(err.message || 'Failed to vote')
    }
  }

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue)
  }

  const wentWellItems = items.filter(i => i.type === 'went_well')
  const toImproveItems = items.filter(i => i.type === 'to_improve')
  const actionItems = items.filter(i => i.type === 'action_item')

  const renderItemList = (itemList: RetroItem[], type: RetroItemType) => (
    <List>
      {itemList.length === 0 ? (
        <Box textAlign="center" py={4}>
          <Typography variant="body2" color="text.secondary">
            No items yet
          </Typography>
        </Box>
      ) : (
        itemList.map((item, index) => (
          <Box key={item.id}>
            {index > 0 && <Divider />}
            <ListItem
              sx={{ px: 0, py: 2 }}
              secondaryAction={
                <Box>
                  {type !== 'action_item' && (
                    <IconButton onClick={() => handleVote(item.id)}>
                      <ThumbUpIcon fontSize="small" />
                      {item.votes !== undefined && item.votes > 0 && (
                        <Typography variant="caption" sx={{ ml: 0.5 }}>
                          {item.votes}
                        </Typography>
                      )}
                    </IconButton>
                  )}
                  <IconButton
                    onClick={() => {
                      setEditingItem(item)
                      setItemDialogOpen(true)
                    }}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton edge="end" onClick={() => handleDeleteItem(item.id)}>
                    <DeleteIcon />
                  </IconButton>
                </Box>
              }
            >
              <ListItemText
                primary={item.content}
                secondary={
                  <Box sx={{ mt: 1 }}>
                    {item.author && (
                      <Typography variant="caption" color="text.secondary" display="block">
                        By {item.author}
                      </Typography>
                    )}
                    {type === 'action_item' && (
                      <Box display="flex" gap={0.5} mt={0.5}>
                        {item.action_owner && (
                          <Chip
                            label={`Owner: ${item.action_owner}`}
                            size="small"
                            variant="outlined"
                            sx={{ height: 20, fontSize: '0.7rem' }}
                          />
                        )}
                        {item.action_status && (
                          <Chip
                            label={item.action_status.replace('_', ' ')}
                            size="small"
                            color={actionStatusColors[item.action_status]}
                            sx={{ height: 20, fontSize: '0.7rem' }}
                          />
                        )}
                      </Box>
                    )}
                  </Box>
                }
              />
            </ListItem>
          </Box>
        ))
      )}
    </List>
  )

  if (loading) {
    return (
      <Container maxWidth="xl">
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    )
  }

  if (error || !retrospective) {
    return (
      <Container maxWidth="xl">
        <Alert severity="error" sx={{ mt: 2 }}>
          {error || 'Retrospective not found'}
        </Alert>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/retrospectives')}
          sx={{ mt: 2 }}
        >
          Back to Retrospectives
        </Button>
      </Container>
    )
  }

  return (
    <Container maxWidth="xl">
      <Box sx={{ mb: 3 }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/retrospectives')}
          sx={{ mb: 2 }}
        >
          Back to Retrospectives
        </Button>

        <Box display="flex" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Box display="flex" alignItems="center" gap={2} mb={1}>
              <RetroIcon fontSize="large" color="primary" />
              <Typography variant="h4" component="h1">
                {retrospective.title}
              </Typography>
            </Box>
            <Box sx={{ mb: 2 }}>
              <Chip
                label={retrospective.status.replace('_', ' ')}
                color={statusColors[retrospective.status]}
                size="small"
                sx={{ mr: 1 }}
              />
              <Chip
                label={new Date(retrospective.date).toLocaleDateString()}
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
          {retrospective.description && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Description
                </Typography>
                <Typography variant="body1" paragraph>
                  {retrospective.description}
                </Typography>
              </CardContent>
            </Card>
          )}

          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs value={tabValue} onChange={handleTabChange}>
                  <Tab label={`Went Well (${wentWellItems.length})`} />
                  <Tab label={`To Improve (${toImproveItems.length})`} />
                  <Tab label={`Action Items (${actionItems.length})`} />
                </Tabs>
              </Box>

              <TabPanel value={tabValue} index={0}>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setNewItemType('went_well')
                    setEditingItem(null)
                    setItemDialogOpen(true)
                  }}
                  sx={{ mb: 2 }}
                >
                  Add Item
                </Button>
                {renderItemList(wentWellItems, 'went_well')}
              </TabPanel>

              <TabPanel value={tabValue} index={1}>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setNewItemType('to_improve')
                    setEditingItem(null)
                    setItemDialogOpen(true)
                  }}
                  sx={{ mb: 2 }}
                >
                  Add Item
                </Button>
                {renderItemList(toImproveItems, 'to_improve')}
              </TabPanel>

              <TabPanel value={tabValue} index={2}>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    setNewItemType('action_item')
                    setEditingItem(null)
                    setItemDialogOpen(true)
                  }}
                  sx={{ mb: 2 }}
                >
                  Add Action Item
                </Button>
                {renderItemList(actionItems, 'action_item')}
              </TabPanel>
            </CardContent>
          </Card>

          {retrospective.summary && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Summary
                </Typography>
                <Typography variant="body1" paragraph>
                  {retrospective.summary}
                </Typography>
              </CardContent>
            </Card>
          )}
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, mb: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" gutterBottom>
              Session Information
            </Typography>
            <Divider sx={{ my: 1 }} />

            <Box mb={2}>
              <Typography variant="caption" color="text.secondary">
                Date
              </Typography>
              <Typography variant="body2">
                {new Date(retrospective.date).toLocaleDateString()}
              </Typography>
            </Box>

            <Box mb={2}>
              <Typography variant="caption" color="text.secondary">
                Status
              </Typography>
              <Typography variant="body2">
                {retrospective.status.replace('_', ' ')}
              </Typography>
            </Box>

            {retrospective.facilitator && (
              <Box mb={2}>
                <Typography variant="caption" color="text.secondary">
                  Facilitator
                </Typography>
                <Typography variant="body2">
                  {retrospective.facilitator}
                </Typography>
              </Box>
            )}

            {retrospective.participants && retrospective.participants.length > 0 && (
              <Box mb={2}>
                <Typography variant="caption" color="text.secondary">
                  Participants
                </Typography>
                <Typography variant="body2">
                  {retrospective.participants.join(', ')}
                </Typography>
              </Box>
            )}

            <Box mb={2}>
              <Typography variant="caption" color="text.secondary">
                Total Items
              </Typography>
              <Typography variant="body2">
                {items.length}
              </Typography>
            </Box>

            <Box mb={2}>
              <Typography variant="caption" color="text.secondary">
                Created
              </Typography>
              <Typography variant="body2">
                {new Date(retrospective.created_at).toLocaleDateString()}
              </Typography>
            </Box>

            <Box>
              <Typography variant="caption" color="text.secondary">
                Last Updated
              </Typography>
              <Typography variant="body2">
                {new Date(retrospective.updated_at).toLocaleDateString()}
              </Typography>
            </Box>
          </Paper>

          {retrospective.team_id && (
            <Paper sx={{ p: 2, mb: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Related Team
              </Typography>
              <Divider sx={{ my: 1 }} />
              <Button
                size="small"
                onClick={() => navigate(`/teams/${retrospective.team_id}`)}
              >
                View Team
              </Button>
            </Paper>
          )}

          {retrospective.initiative_id && (
            <Paper sx={{ p: 2 }}>
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                Related Initiative
              </Typography>
              <Divider sx={{ my: 1 }} />
              <Button
                size="small"
                onClick={() => navigate(`/initiatives/${retrospective.initiative_id}`)}
              >
                View Initiative
              </Button>
            </Paper>
          )}
        </Grid>
      </Grid>

      <RetrospectiveFormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSuccess={() => {
          loadRetrospective()
          setDialogOpen(false)
        }}
        retrospective={retrospective}
      />

      <RetroItemFormDialog
        open={itemDialogOpen}
        onClose={() => {
          setItemDialogOpen(false)
          setEditingItem(null)
        }}
        onSuccess={() => {
          loadItems()
          setItemDialogOpen(false)
          setEditingItem(null)
        }}
        retrospectiveId={retrospective.id}
        itemType={editingItem?.type || newItemType}
        item={editingItem}
      />
    </Container>
  )
}
