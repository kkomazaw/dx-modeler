import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  MenuItem,
  Box,
  Alert,
  Typography,
} from '@mui/material'
import { retroItemApi } from '@/services/retrospectiveApi'
import type { RetroItem, RetroItemCreate, RetroItemUpdate, RetroItemType, ActionItemStatus } from '@/types/retrospective'

interface RetroItemFormDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  retrospectiveId: string
  itemType: RetroItemType
  item?: RetroItem | null
}

const actionStatusOptions: ActionItemStatus[] = [
  'todo',
  'in_progress',
  'done',
  'wont_do',
]

const typeLabels: Record<RetroItemType, string> = {
  went_well: 'Went Well',
  to_improve: 'To Improve',
  action_item: 'Action Item',
}

export default function RetroItemFormDialog({
  open,
  onClose,
  onSuccess,
  retrospectiveId,
  itemType,
  item,
}: RetroItemFormDialogProps) {
  const [formData, setFormData] = useState({
    content: '',
    author: '',
    action_owner: '',
    action_status: 'todo' as ActionItemStatus,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (item) {
      setFormData({
        content: item.content,
        author: item.author || '',
        action_owner: item.action_owner || '',
        action_status: item.action_status || 'todo',
      })
    } else {
      setFormData({
        content: '',
        author: '',
        action_owner: '',
        action_status: 'todo',
      })
    }
    setError(null)
  }, [item, open])

  const handleChange = (field: string) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: event.target.value,
    }))
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoading(true)
    setError(null)

    try {
      if (item) {
        // Update existing item
        const updateData: RetroItemUpdate = {
          content: formData.content,
          action_owner: itemType === 'action_item' ? (formData.action_owner || undefined) : undefined,
          action_status: itemType === 'action_item' ? formData.action_status : undefined,
        }
        await retroItemApi.updateRetroItem(item.id, updateData)
      } else {
        // Create new item
        const createData: RetroItemCreate = {
          type: itemType,
          content: formData.content,
          author: formData.author || undefined,
          action_owner: itemType === 'action_item' ? (formData.action_owner || undefined) : undefined,
          action_status: itemType === 'action_item' ? formData.action_status : undefined,
        }
        await retroItemApi.createRetroItem(retrospectiveId, createData)
      }

      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message || 'Failed to save item')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle>
          {item ? 'Edit' : 'Add'} {typeLabels[itemType]}
        </DialogTitle>
        <DialogContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                multiline
                rows={4}
                label="Content"
                value={formData.content}
                onChange={handleChange('content')}
                disabled={loading}
                helperText={
                  itemType === 'went_well' ? 'What went well?' :
                  itemType === 'to_improve' ? 'What can we improve?' :
                  'What action should we take?'
                }
              />
            </Grid>

            {!item && (
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Author"
                  value={formData.author}
                  onChange={handleChange('author')}
                  disabled={loading}
                  helperText="Optional: Who contributed this item?"
                />
              </Grid>
            )}

            {itemType === 'action_item' && (
              <>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Owner"
                    value={formData.action_owner}
                    onChange={handleChange('action_owner')}
                    disabled={loading}
                    helperText="Who will do this?"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="Status"
                    value={formData.action_status}
                    onChange={handleChange('action_status')}
                    disabled={loading}
                  >
                    {actionStatusOptions.map((status) => (
                      <MenuItem key={status} value={status}>
                        {status.replace('_', ' ')}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
              </>
            )}

            <Grid item xs={12}>
              <Box sx={{ p: 2, bgcolor: 'background.default', borderRadius: 1 }}>
                <Typography variant="caption" color="text.secondary" display="block" gutterBottom>
                  {itemType === 'went_well' && 'Example: "Great collaboration between frontend and backend teams"'}
                  {itemType === 'to_improve' && 'Example: "Need better test coverage before deployment"'}
                  {itemType === 'action_item' && 'Example: "Schedule weekly sync meetings with stakeholders"'}
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={loading}>
            {loading ? 'Saving...' : item ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
