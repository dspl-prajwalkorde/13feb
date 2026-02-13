'use client';

import { useEffect, useState } from 'react';
import { Box, Typography, Paper, Button, Stack, TextField, Dialog, DialogTitle, DialogContent, DialogActions, Tabs, Tab } from '@mui/material';
import api from '@/app/lib/api';

export default function HRDashboard() {
  const [leaves, setLeaves] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [allLeaves, setAllLeaves] = useState([]);
  const [tabValue, setTabValue] = useState(0);
  const [openDialog, setOpenDialog] = useState(false);
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [selectedLeaveType, setSelectedLeaveType] = useState(null);
  const [adjustment, setAdjustment] = useState('');
  const [newEmployee, setNewEmployee] = useState({ email: '', full_name: '', password: '' });

  const fetchPendingLeaves = async () => {
    try {
      const res = await api.get('/api/leaves/pending');
      setLeaves(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchEmployees = async () => {
    try {
      const res = await api.get('/api/leaves/employees');
      setEmployees(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAllLeaves = async () => {
    try {
      const res = await api.get('/api/leaves/all');
      setAllLeaves(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const approveLeave = async (id) => {
    await api.post(`/api/leaves/${id}/approve`);
    fetchPendingLeaves();
  };

  const rejectLeave = async (id) => {
    await api.post(`/api/leaves/${id}/reject`);
    fetchPendingLeaves();
  };

  const handleOpenDialog = (employee, leaveBalance) => {
    setSelectedEmployee(employee);
    setSelectedLeaveType(leaveBalance);
    setAdjustment('');
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedEmployee(null);
    setSelectedLeaveType(null);
    setAdjustment('');
  };

  const handleAdjustQuota = async () => {
    try {
      const adjustmentValue = parseInt(adjustment);
      if (isNaN(adjustmentValue)) {
        alert('Please enter a valid number');
        return;
      }

      await api.post('/api/leaves/adjust-quota', {
        user_id: selectedEmployee.user_id,
        leave_type_id: selectedLeaveType.leave_type_id,
        adjustment: adjustmentValue,
      });

      alert('Quota adjusted successfully');
      handleCloseDialog();
      fetchEmployees();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to adjust quota');
    }
  };

  const handleAddEmployee = async () => {
    try {
      if (!newEmployee.email || !newEmployee.full_name || !newEmployee.password) {
        alert('All fields are required');
        return;
      }

      await api.post('/api/hr/employees', newEmployee);
      alert('Employee added successfully');
      setOpenAddDialog(false);
      setNewEmployee({ email: '', full_name: '', password: '' });
      fetchEmployees();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add employee');
    }
  };

  useEffect(() => {
    fetchPendingLeaves();
    fetchEmployees();
    fetchAllLeaves();
  }, []);

  return (
    <Box>
      <Typography variant="h4" mb={3}>
        HR Dashboard
      </Typography>

      <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)} sx={{ mb: 3 }}>
        <Tab label="Pending Requests" />
        <Tab label="Manage Employee Quotas" />
        <Tab label="All Leave History" />
      </Tabs>

      {tabValue === 0 && (
        <Box>
          <Typography variant="h5" mb={3}>
            Pending Leave Requests
          </Typography>

          {leaves.length === 0 ? (
            <Typography>No pending requests</Typography>
          ) : (
            leaves.map((leave) => (
              <Paper key={leave.leave_id} sx={{ p: 2, mb: 2 }}>
                <Typography><strong>Employee Name:</strong> {leave.employee_name}</Typography>
                <Typography><strong>Leave Type:</strong> {leave.leave_type}</Typography>
                <Typography><strong>From:</strong> {leave.start_date}</Typography>
                <Typography><strong>To:</strong> {leave.end_date}</Typography>
                <Typography><strong>Total Days:</strong> {leave.total_days}</Typography>
                <Typography><strong>Reason:</strong> {leave.reason}</Typography>

                <Stack direction="row" spacing={2} mt={2}>
                  <Button
                    variant="contained"
                    color="success"
                    onClick={() => approveLeave(leave.leave_id)}
                  >
                    Approve
                  </Button>

                  <Button
                    variant="contained"
                    color="error"
                    onClick={() => rejectLeave(leave.leave_id)}
                  >
                    Reject
                  </Button>
                </Stack>
              </Paper>
            ))
          )}
        </Box>
      )}

      {tabValue === 1 && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h5">Employee Leave Quotas</Typography>
            <Button variant="contained" onClick={() => setOpenAddDialog(true)}>
              Add New Employee
            </Button>
          </Box>

          {employees.length === 0 ? (
            <Typography>No employees found</Typography>
          ) : (
            employees.map((employee) => (
              <Paper key={employee.user_id} sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" mb={2}>
                  {employee.full_name} ({employee.email})
                </Typography>

                {employee.leave_balances.map((balance) => (
                  <Paper key={balance.leave_type_id} sx={{ p: 2, mb: 2, background: 'rgba(0, 229, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Box>
                        <Typography><strong>{balance.leave_type}</strong></Typography>
                        <Typography>Total Quota: {balance.total_quota} days</Typography>
                        <Typography>Used: {balance.used_days} days</Typography>
                        <Typography>Remaining: {balance.remaining_days} days</Typography>
                      </Box>
                      <Button
                        variant="outlined"
                        onClick={() => handleOpenDialog(employee, balance)}
                      >
                        Adjust Quota
                      </Button>
                    </Stack>
                  </Paper>
                ))}
              </Paper>
            ))
          )}
        </Box>
      )}

      {tabValue === 2 && (
        <Box>
          <Typography variant="h5" mb={3}>
            All Leave History
          </Typography>

          {allLeaves.length === 0 ? (
            <Typography>No leave records found</Typography>
          ) : (
            allLeaves.map((leave) => (
              <Paper key={leave.leave_id} sx={{ p: 3, mb: 2, background: 'rgba(0, 229, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                <Stack spacing={1}>
                  <Typography variant="h6">{leave.employee_name} ({leave.employee_email})</Typography>
                  <Typography><strong>Leave Type:</strong> {leave.leave_type}</Typography>
                  <Typography><strong>Duration:</strong> {leave.start_date} to {leave.end_date} ({leave.total_days} days)</Typography>
                  <Typography><strong>Status:</strong> <span style={{ color: leave.status === 'APPROVED' ? '#00e676' : leave.status === 'REJECTED' ? '#ff1744' : '#ffa726' }}>{leave.status}</span></Typography>
                  <Typography><strong>Applied On:</strong> {leave.applied_at ? new Date(leave.applied_at).toLocaleDateString() : 'N/A'}</Typography>
                  {leave.reason && <Typography><strong>Reason:</strong> {leave.reason}</Typography>}
                  {leave.rejection_reason && <Typography color="error"><strong>Rejection Reason:</strong> {leave.rejection_reason}</Typography>}
                  {leave.processed_at && <Typography><strong>Processed On:</strong> {new Date(leave.processed_at).toLocaleDateString()}</Typography>}
                </Stack>
              </Paper>
            ))
          )}
        </Box>
      )}

      <Dialog open={openDialog} onClose={handleCloseDialog}>
        <DialogTitle>Adjust Leave Quota</DialogTitle>
        <DialogContent>
          {selectedEmployee && selectedLeaveType && (
            <Box sx={{ pt: 2 }}>
              <Typography mb={2}>
                <strong>Employee:</strong> {selectedEmployee.full_name}
              </Typography>
              <Typography mb={2}>
                <strong>Leave Type:</strong> {selectedLeaveType.leave_type}
              </Typography>
              <Typography mb={2}>
                <strong>Current Quota:</strong> {selectedLeaveType.total_quota} days
              </Typography>
              <TextField
                label="Adjustment (use + or - for add/deduct)"
                type="number"
                fullWidth
                value={adjustment}
                onChange={(e) => setAdjustment(e.target.value)}
                placeholder="e.g., +5 or -3"
                helperText="Enter positive number to add, negative to deduct"
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleAdjustQuota} variant="contained">
            Adjust
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={openAddDialog} onClose={() => setOpenAddDialog(false)}>
        <DialogTitle>Add New Employee</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2, minWidth: 400 }}>
            <TextField
              label="Email"
              type="email"
              fullWidth
              value={newEmployee.email}
              onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
            />
            <TextField
              label="Full Name"
              fullWidth
              value={newEmployee.full_name}
              onChange={(e) => setNewEmployee({ ...newEmployee, full_name: e.target.value })}
            />
            <TextField
              label="Password"
              type="password"
              fullWidth
              value={newEmployee.password}
              onChange={(e) => setNewEmployee({ ...newEmployee, password: e.target.value })}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAddDialog(false)}>Cancel</Button>
          <Button onClick={handleAddEmployee} variant="contained">
            Add Employee
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}