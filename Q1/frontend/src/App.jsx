import React, { useState, useEffect } from 'react';
import { 
  Container, AppBar, Toolbar, Typography, Tabs, Tab, Box, Card, 
  CardContent, Chip, FormControl, InputLabel, Select, MenuItem, 
  Pagination, CircularProgress, Alert, Badge, IconButton 
} from '@mui/material';
import { Notifications, NotificationImportant, CheckCircle } from '@mui/icons-material';

const BACKEND_ALL_URL = "http://localhost:5000/api/all-notifications";
const BACKEND_PRIORITY_URL = "http://localhost:5000/api/priority-notifications";

export default function App() {
  const [currentTab, setCurrentTab] = useState(0); // 0 = All, 1 = Priority Inbox
  const [notifications, setNotifications] = useState([]);
  const [readIds, setReadIds] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const fetchNotifications = async () => {
    setLoading(true);
    setError(null);

    try {
      const url = currentTab === 0 ? BACKEND_ALL_URL : BACKEND_PRIORITY_URL;
      const queryParams = new URLSearchParams();
      
      queryParams.append('limit', limit);
      if (currentTab === 0) {
        queryParams.append('page', page);
        if (typeFilter) queryParams.append('notification_type', typeFilter);
      }

      const response = await fetch(`${url}?${queryParams.toString()}`);
      if (!response.ok) throw new Error(`Server responded with status: ${response.status}`);
      
      const data = await response.json();
      setNotifications(data.notifications || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [currentTab, page, limit, typeFilter]);

  const handleMarkAsRead = (id) => {
    setReadIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <AppBar position="static" color="primary" sx={{ borderRadius: 2, mb: 3 }}>
        <Toolbar>
          <Notifications sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
            Campus Notifications Microservice
          </Typography>
        </Toolbar>
      </AppBar>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={currentTab} onChange={(e, val) => { setCurrentTab(val); setPage(1); }} centered variant="fullWidth">
          <Tab label="All Notifications" icon={<Notifications />} iconPosition="start" />
          <Tab label="Priority Inbox (Stage 1)" icon={<NotificationImportant />} iconPosition="start" />
        </Tabs>
      </Box>

      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        {currentTab === 0 && (
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Notification Type</InputLabel>
            <Select value={typeFilter} label="Notification Type" onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}>
              <MenuItem value=""><em>All Types</em></MenuItem>
              <MenuItem value="Placement">Placement</MenuItem>
              <MenuItem value="Result">Result</MenuItem>
              <MenuItem value="Event">Event</MenuItem>
            </Select>
          </FormControl>
        )}

        <FormControl size="small" sx={{ minWidth: 100 }}>
          <InputLabel>Limit</InputLabel>
          <Select value={limit} label="Limit" onChange={(e) => { setLimit(e.target.value); setPage(1); }}>
            <MenuItem value={5}>5</MenuItem>
            <MenuItem value={10}>10</MenuItem>
            <MenuItem value={15}>15</MenuItem>
            <MenuItem value={20}>20</MenuItem>
          </Select>
        </FormControl>
      </Box>

      {loading && <Box sx={{ display: 'flex', justifyContent: 'center', my: 5 }}><CircularProgress /></Box>}
      {error && <Alert severity="error" sx={{ mb: 3 }}>Error: {error}. Make sure your backend server is running on port 5000.</Alert>}

      {!loading && !error && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {notifications.map((item) => {
            if (!item) return null;
            const isRead = readIds.has(item.ID);
            return (
              <Badge key={item.ID} color="secondary" variant="dot" invisible={isRead} sx={{ width: '100%' }}>
                <Card variant="outlined" sx={{ 
                  width: '100%', 
                  opacity: isRead ? 0.6 : 1,
                  borderLeft: `5px solid ${item.Type === 'Placement' ? '#2e7d32' : item.Type === 'Result' ? '#ed6c02' : '#0288d1'}`
                }}>
                  <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                        <Chip label={item.Type || 'Notification'} size="small" color={item.Type === 'Placement' ? 'success' : item.Type === 'Result' ? 'warning' : 'info'} />
                        <Typography variant="caption" color="text.secondary">{item.Timestamp || ''}</Typography>
                      </Box>
                      <Typography variant="body1">{item.Message || ''}</Typography>
                    </Box>
                    <IconButton onClick={() => handleMarkAsRead(item.ID)} color={isRead ? "default" : "primary"}>
                      <CheckCircle />
                    </IconButton>
                  </CardContent>
                </Card>
              </Badge>
            );
          })}

          {currentTab === 0 && notifications.length > 0 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Pagination count={5} page={page} onChange={(e, val) => setPage(val)} color="primary" />
            </Box>
          )}
        </Box>
      )}
    </Container>
  );
}
