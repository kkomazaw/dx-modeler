import { Outlet } from 'react-router-dom'
import { Box, AppBar, Toolbar, Typography, IconButton, Drawer, List, ListItem, ListItemIcon, ListItemText, ListItemButton } from '@mui/material'
import { Menu as MenuIcon, Dashboard, Assessment, AccountTree, People, AutoAwesome, WorkOutline, Computer, TrendingUp, EmojiEvents, Search, Warning, Stream, Gavel, Block, Analytics, Timeline, Description, Notifications } from '@mui/icons-material'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const drawerWidth = 240

const menuItems = [
  { text: 'Dashboard', icon: <Dashboard />, path: '/' },
  { text: 'Notifications', icon: <Notifications />, path: '/notifications' },
  { text: 'Metrics & Analytics', icon: <Analytics />, path: '/metrics' },
  { text: 'Roadmap & Timeline', icon: <Timeline />, path: '/roadmap' },
  { text: 'Reports & Export', icon: <Description />, path: '/reports' },
  { text: 'Strategies', icon: <AccountTree />, path: '/strategies' },
  { text: 'OKRs', icon: <Assessment />, path: '/okrs' },
  { text: 'Initiatives', icon: <WorkOutline />, path: '/initiatives' },
  { text: 'Workstreams', icon: <Stream />, path: '/workstreams' },
  { text: 'Systems', icon: <Computer />, path: '/systems' },
  { text: 'KPIs', icon: <TrendingUp />, path: '/kpis' },
  { text: 'Teams', icon: <People />, path: '/teams' },
  { text: 'Retrospectives', icon: <EmojiEvents />, path: '/retrospectives' },
  { text: 'User Research', icon: <Search />, path: '/user-researches' },
  { text: 'Issues & Risks', icon: <Warning />, path: '/issues' },
  { text: 'Dependencies & Blockers', icon: <Block />, path: '/dependencies' },
  { text: 'Decision Log', icon: <Gavel />, path: '/decisions' },
  { text: 'AI Assistant', icon: <AutoAwesome />, path: '/ai-assistant' },
]

export default function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const navigate = useNavigate()

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen)
  }

  const drawer = (
    <div>
      <Toolbar>
        <Typography variant="h6" noWrap component="div">
          DX-Modeler
        </Typography>
      </Toolbar>
      <List>
        {menuItems.map((item) => (
          <ListItem key={item.text} disablePadding>
            <ListItemButton onClick={() => navigate(item.path)}>
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </div>
  )

  return (
    <Box sx={{ display: 'flex', width: '100%' }}>
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="open drawer"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { sm: 'none' } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div">
            DX-Modeler
          </Typography>
        </Toolbar>
      </AppBar>

      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={handleDrawerToggle}
        ModalProps={{
          keepMounted: true,
        }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
        }}
      >
        {drawer}
      </Drawer>

      {/* Desktop drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', sm: 'block' },
          width: drawerWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box' },
        }}
      >
        {drawer}
      </Drawer>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          mt: 8,
        }}
      >
        <Outlet />
      </Box>
    </Box>
  )
}
