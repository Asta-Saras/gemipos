import React, { useState } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  TextField,
  Button,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Chip,
  Divider,
  Alert,
  InputAdornment,
  IconButton,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  CircularProgress,
  Collapse,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationOnIcon,
  Clear as ClearIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  CloudDownload as CloudDownloadIcon,
  Settings as SettingsIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { RootState, store } from '../store/store';
import { endConversation } from '../store/slices/conversationSlice';
import { 
  addDemoPatient,
  setCurrentPatient, 
  setSearchResults, 
  setSearchTerm, 
  clearSearchResults,
  setLoading,
  setError,
  clearError 
} from '../store/slices/patientSlice';
import type { Patient } from '../store/slices/patientSlice';

const PatientSearch: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentPatient, searchResults, searchTerm, recentPatients, demoPatients, isLoading, error } = useSelector((state: RootState) => state.patients);
  
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(currentPatient?.patient_id || null);
  const [fhirExpanded, setFhirExpanded] = useState(false);
  const [fhirPatientId, setFhirPatientId] = useState('');
  const [fhirLoading, setFhirLoading] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [connectionMessage, setConnectionMessage] = useState('');
  const [availablePatientIds, setAvailablePatientIds] = useState<string[]>([]);
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoName, setDemoName] = useState('');
  const [demoAge, setDemoAge] = useState('');

  const finishPreviousConversation = (nextPatientId: string) => {
    const { activeConversation } = store.getState().conversations;
    if (activeConversation && activeConversation.patient_id !== nextPatientId) dispatch(endConversation());
  };

  const handleAddDemoPatient = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = demoName.trim();
    const age = Number(demoAge);
    if (!name || !demoAge.trim() || !Number.isInteger(age) || age < 0 || age > 120) return;

    const id = `demo-${crypto.randomUUID()}`;
    finishPreviousConversation(id);
    dispatch(addDemoPatient({
      patient_id: id,
      source: 'demo',
      name,
      age,
      birth_date: '',
      gender: 'unspecified',
      conditions: [],
      medications: [],
      allergies: [],
      recent_visits: [],
    }));
    setSelectedPatientId(id);
    setDemoName('');
    setDemoAge('');
    setDemoOpen(false);
  };

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    
    dispatch(setLoading(true));
    dispatch(clearError());
    
    try {
      // Import FHIR MCP service dynamically to avoid bundling issues
      const { FHIRMcpService } = await import('../services/fhirMcpService');
      const fhirService = FHIRMcpService.getService();
      const results = await fhirService.searchPatients(searchTerm);
      dispatch(setSearchResults(results));
    } catch (error) {
      dispatch(setError(error instanceof Error ? error.message : 'Failed to search patients'));
      console.error('Patient search failed:', error);
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleSelectPatient = async (patient: Patient) => {
    setSelectedPatientId(patient.patient_id);
    dispatch(setLoading(true));
    
    try {
      // Import FHIR MCP service dynamically to avoid bundling issues
      const { FHIRMcpService } = await import('../services/fhirMcpService');
      const fhirService = FHIRMcpService.getService();
      const comprehensivePatientData = await fhirService.getComprehensivePatientData(patient.patient_id);
      finishPreviousConversation(patient.patient_id);
      dispatch(setCurrentPatient(comprehensivePatientData));
    } catch (error) {
      dispatch(setError(error instanceof Error ? error.message : 'Failed to load comprehensive patient data'));
      console.error('Failed to load patient data:', error);
      // Fallback to basic patient data if comprehensive fetch fails
      finishPreviousConversation(patient.patient_id);
      dispatch(setCurrentPatient({ ...patient, conditions: [], medications: [], allergies: [], recent_visits: [] }));
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleClearSearch = () => {
    dispatch(clearSearchResults());
    dispatch(setSearchTerm(''));
  };

  const testFhirConnection = async () => {
    setConnectionStatus('testing');
    setConnectionMessage('Testing connection...');
    
    try {
      const { FHIRMcpService } = await import('../services/fhirMcpService');
      const fhirService = FHIRMcpService.getService();
      const result = await fhirService.testConnection();
      
      if (result.success) {
        setConnectionStatus('success');
        setConnectionMessage(`${result.message}${result.serverInfo ? ` (${result.serverInfo.software} ${result.serverInfo.version})` : ''}`);
        
        // Load available patient IDs
        try {
          const patientIds = await fhirService.getAvailablePatientIds(20);
          setAvailablePatientIds(patientIds);
        } catch (error) {
          console.warn('Failed to load patient IDs:', error);
        }
      } else {
        setConnectionStatus('error');
        setConnectionMessage(result.message);
      }
    } catch (error) {
      setConnectionStatus('error');
      setConnectionMessage(error instanceof Error ? error.message : 'Connection failed');
    }
  };

  const loadPatientFromFhir = async () => {
    if (!fhirPatientId.trim()) {
      alert('Please enter a patient ID');
      return;
    }

    setFhirLoading(true);
    dispatch(setLoading(true));
    dispatch(clearError());

    try {
      const { FHIRMcpService } = await import('../services/fhirMcpService');
      const fhirService = FHIRMcpService.getService();
      const comprehensivePatientData = await fhirService.getComprehensivePatientData(fhirPatientId.trim());

      if (comprehensivePatientData.success === false) {
        throw new Error(comprehensivePatientData.message || 'Failed to retrieve complete patient data.');
      }

      finishPreviousConversation(comprehensivePatientData.patient_id);
      dispatch(setCurrentPatient(comprehensivePatientData));
      setSelectedPatientId(comprehensivePatientData.patient_id);
      alert(`Successfully loaded patient: ${comprehensivePatientData.name}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load patient';
      dispatch(setError(errorMessage));
      alert(`Failed to load patient ${fhirPatientId}: ${errorMessage}`);
    } finally {
      setFhirLoading(false);
      dispatch(setLoading(false));
    }
  };

  const getGenderIcon = (gender: string) => {
    return <PersonIcon />;
  };

  const getAgeColor = (age: number) => {
    if (age < 18) return 'info';
    if (age > 65) return 'warning';
    return 'default';
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <Box className="care-page-heading">
        <div>
          <h1>Patient Search</h1>
          <p>Find a FHIR record or create a fictional patient for the demo.</p>
        </div>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDemoOpen(true)}>Add Demo Patient</Button>
      </Box>
      <Dialog open={demoOpen} onClose={() => setDemoOpen(false)} fullWidth maxWidth="xs" aria-labelledby="demo-patient-title">
        <Box component="form" onSubmit={handleAddDemoPatient}>
          <DialogTitle id="demo-patient-title">Add Demo Patient</DialogTitle>
          <DialogContent>
            <Typography variant="body2" sx={{ mb: 2 }}>Use a fictional name and age. This record is kept in this browser tab for the demo.</Typography>
            <TextField autoFocus required fullWidth label="Fictional name" value={demoName} inputProps={{ maxLength: 80 }} onChange={(event) => setDemoName(event.target.value)} sx={{ mb: 2 }} />
            <TextField required fullWidth type="number" label="Age" value={demoAge} inputProps={{ min: 0, max: 120, step: 1 }} onChange={(event) => setDemoAge(event.target.value)} />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDemoOpen(false)}>Cancel</Button>
            <Button variant="contained" type="submit">Add and select</Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Grid container spacing={3}>
        {/* Search Section */}
        <Grid item xs={12} md={8}>
          {demoPatients.length > 0 && (
            <Card className="care-patient-panel">
              <CardContent>
                <Typography variant="h6" gutterBottom>Demo Patients</Typography>
                <List disablePadding>
                  {demoPatients.map((patient) => (
                    <ListItem key={patient.patient_id} disableGutters secondaryAction={
                      <Button size="small" disabled={currentPatient?.patient_id === patient.patient_id} onClick={() => {
                        finishPreviousConversation(patient.patient_id);
                        dispatch(setCurrentPatient(patient));
                        dispatch(clearError());
                        setSelectedPatientId(patient.patient_id);
                      }}>
                        {currentPatient?.patient_id === patient.patient_id ? 'Selected' : 'Select'}
                      </Button>
                    }>
                      <ListItemText primary={patient.name} secondary={`Age ${patient.age} · Demo record`} />
                    </ListItem>
                  ))}
                </List>
              </CardContent>
            </Card>
          )}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Search Patients
              </Typography>
              
              <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                <TextField
                  fullWidth
                  placeholder="Search by name, ID, or other identifier..."
                  value={searchTerm}
                  onChange={(e) => dispatch(setSearchTerm(e.target.value))}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleSearch();
                    }
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                    endAdornment: searchTerm && (
                      <InputAdornment position="end">
                        <IconButton onClick={handleClearSearch} size="small">
                          <ClearIcon />
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
                <Button
                  variant="contained"
                  onClick={handleSearch}
                  disabled={!searchTerm.trim() || isLoading}
                  sx={{ minWidth: 120 }}
                >
                  {isLoading ? <CircularProgress size={24} /> : 'Search'}
                </Button>
              </Box>

              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}

              {/* Search Results */}
              {searchResults.length > 0 && (
                <Box>
                  <Typography variant="subtitle1" gutterBottom>
                    Search Results ({searchResults.length})
                  </Typography>
                  <List>
                    {searchResults.map((patient, index) => (
                      <React.Fragment key={patient.patient_id}>
                        <ListItem
                          button
                          onClick={() => handleSelectPatient(patient)}
                          selected={selectedPatientId === patient.patient_id}
                          sx={{ 
                            borderRadius: 1,
                            mb: 1,
                            bgcolor: selectedPatientId === patient.patient_id ? 'action.selected' : 'background.paper',
                          }}
                        >
                          <ListItemAvatar>
                            <Avatar sx={{ bgcolor: 'primary.main' }}>
                              {getGenderIcon(patient.gender)}
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="subtitle1" fontWeight="bold">
                                  {patient.name}
                                </Typography>
                                <Chip 
                                  label={`${patient.age}y`} 
                                  size="small" 
                                  color={getAgeColor(patient.age) as any}
                                />
                                <Chip 
                                  label={patient.gender} 
                                  size="small" 
                                  variant="outlined"
                                />
                              </Box>
                            }
                            secondary={
                              <Box>
                                <Typography variant="body2" color="text.secondary">
                                  ID: {patient.patient_id} • DOB: {patient.birth_date}
                                </Typography>
                                {patient.phone && (
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 0.5 }}>
                                    <PhoneIcon fontSize="small" />
                                    <Typography variant="body2">{patient.phone}</Typography>
                                  </Box>
                                )}
                                {patient.email && (
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                    <EmailIcon fontSize="small" />
                                    <Typography variant="body2">{patient.email}</Typography>
                                  </Box>
                                )}
                              </Box>
                            }
                          />
                          {selectedPatientId === patient.patient_id && (
                            <CheckCircleIcon color="primary" />
                          )}
                        </ListItem>
                        {index < searchResults.length - 1 && <Divider />}
                      </React.Fragment>
                    ))}
                  </List>
                </Box>
              )}

              {/* Recent Patients */}
              {searchResults.length === 0 && !searchTerm && (
                <Box>
                  <Typography variant="subtitle1" gutterBottom>
                    Recent Patients
                  </Typography>
                  <List>
                    {recentPatients.length === 0 && <Typography variant="body2" color="text.secondary">No recent FHIR patients.</Typography>}
                    {recentPatients.map((patient, index) => (
                      <React.Fragment key={patient.patient_id}>
                        <ListItem
                          button
                          onClick={() => handleSelectPatient(patient)}
                          selected={selectedPatientId === patient.patient_id}
                          sx={{ 
                            borderRadius: 1,
                            mb: 1,
                            bgcolor: selectedPatientId === patient.patient_id ? 'action.selected' : 'background.paper',
                          }}
                        >
                          <ListItemAvatar>
                            <Avatar sx={{ bgcolor: 'secondary.main' }}>
                              {getGenderIcon(patient.gender)}
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="subtitle1" fontWeight="bold">
                                  {patient.name}
                                </Typography>
                                <Chip 
                                  label={`${patient.age}y`} 
                                  size="small" 
                                  color={getAgeColor(patient.age) as any}
                                />
                                <Chip 
                                  label={patient.gender} 
                                  size="small" 
                                  variant="outlined"
                                />
                              </Box>
                            }
                            secondary={
                              <Typography variant="body2" color="text.secondary">
                                ID: {patient.patient_id} • DOB: {patient.birth_date}
                              </Typography>
                            }
                          />
                          {selectedPatientId === patient.patient_id && (
                            <CheckCircleIcon color="primary" />
                          )}
                        </ListItem>
                        {index < recentPatients.length - 1 && <Divider />}
                      </React.Fragment>
                    ))}
                  </List>
                </Box>
              )}
            </CardContent>
          </Card>

          {/* FHIR Data Loader */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <CloudDownloadIcon color="primary" />
                  <Typography variant="h6">
                    FHIR Data Loader
                  </Typography>
                </Box>
                <IconButton 
                  onClick={() => setFhirExpanded(!fhirExpanded)}
                  size="small"
                >
                  {fhirExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                </IconButton>
              </Box>
              
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Load real patient data from FHIR server 
              </Typography>

              <Collapse in={fhirExpanded}>
                <Box sx={{ pt: 2, borderTop: 1, borderColor: 'divider' }}>
                  {/* Connection Test */}
                  <Box sx={{ mb: 3 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Button
                        variant="outlined"
                        onClick={testFhirConnection}
                        disabled={connectionStatus === 'testing'}
                        startIcon={<SettingsIcon />}
                        size="small"
                      >
                        {connectionStatus === 'testing' ? 'Testing...' : 'Test Connection'}
                      </Button>
                      
                      {connectionStatus === 'success' && (
                        <Chip 
                          label="Connected" 
                          color="success" 
                          size="small" 
                          icon={<CheckCircleIcon />} 
                        />
                      )}
                      {connectionStatus === 'error' && (
                        <Chip 
                          label="Error" 
                          color="error" 
                          size="small" 
                          icon={<WarningIcon />} 
                        />
                      )}
                    </Box>
                    
                    {connectionMessage && (
                      <Alert 
                        severity={connectionStatus === 'success' ? 'success' : connectionStatus === 'error' ? 'error' : 'info'}
                        sx={{ mb: 2 }}
                      >
                        {connectionMessage}
                      </Alert>
                    )}
                  </Box>

                  {/* Patient ID Input */}
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Load Patient by ID
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Patient ID"
                        value={fhirPatientId}
                        onChange={(e) => setFhirPatientId(e.target.value)}
                        placeholder="e.g., example-patient-1"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            loadPatientFromFhir();
                          }
                        }}
                      />
                      <Button
                        variant="contained"
                        onClick={loadPatientFromFhir}
                        disabled={!fhirPatientId.trim() || fhirLoading}
                        sx={{ minWidth: 100 }}
                      >
                        {fhirLoading ? <CircularProgress size={20} /> : 'Load'}
                      </Button>
                    </Box>
                  </Box>

                  {/* Available Patient IDs */}
                  {availablePatientIds.length > 0 && (
                    <Box>
                      <Typography variant="subtitle2" gutterBottom>
                        Available Patient IDs
                      </Typography>
                      <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                        <InputLabel>Select Patient ID</InputLabel>
                        <Select
                          value={fhirPatientId}
                          onChange={(e) => setFhirPatientId(e.target.value)}
                          label="Select Patient ID"
                        >
                          {availablePatientIds.map((id) => (
                            <MenuItem key={id} value={id}>
                              {id}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Box>
                  )}

                  <Box sx={{ bgcolor: 'grey.50', p: 2, borderRadius: 1 }}>
                    <Typography variant="caption" color="text.secondary">
                      <strong>FHIR Server:</strong> {process.env.REACT_APP_FHIR_BASE_URL || 'http://localhost:8080/fhir'}
                    </Typography>
                  </Box>
                </Box>
              </Collapse>
            </CardContent>
          </Card>
        </Grid>

        {/* Selected Patient Details */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Selected Patient
              </Typography>
              
              {currentPatient ? (
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ bgcolor: 'primary.main', mr: 2, width: 56, height: 56 }}>
                      <PersonIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h6">{currentPatient.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {currentPatient.age} years old • {currentPatient.gender}
                      </Typography>
                    </Box>
                  </Box>

                  <Divider sx={{ mb: 2 }} />

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Contact Information
                    </Typography>
                    {currentPatient.phone && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <PhoneIcon fontSize="small" />
                        <Typography variant="body2">{currentPatient.phone}</Typography>
                      </Box>
                    )}
                    {currentPatient.email && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <EmailIcon fontSize="small" />
                        <Typography variant="body2">{currentPatient.email}</Typography>
                      </Box>
                    )}
                    {currentPatient.address && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <LocationOnIcon fontSize="small" />
                        <Typography variant="body2">{currentPatient.address}</Typography>
                      </Box>
                    )}
                  </Box>

                  <Divider sx={{ mb: 2 }} />

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Clinical Summary
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">
                          Active Conditions: {currentPatient.conditions?.length || 0}
                        </Typography>
                        {currentPatient.conditions?.slice(0, 2).map((condition: any, index: number) => (
                          <Chip
                            key={index}
                            label={condition.display}
                            size="small"
                            sx={{ mr: 0.5, mt: 0.5 }}
                          />
                        ))}
                      </Box>
                      
                      <Box>
                        <Typography variant="body2" fontWeight="bold">
                          Current Medications: {currentPatient.medications?.length || 0}
                        </Typography>
                        {currentPatient.medications?.slice(0, 2).map((medication: any, index: number) => (
                          <Chip
                            key={index}
                            label={medication.name}
                            size="small"
                            variant="outlined"
                            sx={{ mr: 0.5, mt: 0.5 }}
                          />
                        ))}
                      </Box>

                      {currentPatient.allergies?.length > 0 && (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <WarningIcon fontSize="small" color="warning" />
                          <Typography variant="body2" color="warning.main">
                            Allergies: {currentPatient.allergies.join(', ')}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Box>

                  <Button
                    variant="contained"
                    fullWidth
                    onClick={() => {
                      // Navigate to agent console using React Router (preserves Redux state)
                      navigate('/agents');
                    }}
                  >
                    {currentPatient.source === 'demo' ? 'Open Demo Console' : 'Start AI Assessment'}
                  </Button>
                </Box>
              ) : (
                <Box sx={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  py: 4,
                  color: 'text.secondary' 
                }}>
                  <PersonIcon sx={{ fontSize: 48, mb: 2 }} />
                  <Typography variant="body1" gutterBottom>
                    No Patient Selected
                  </Typography>
                  <Typography variant="body2" textAlign="center">
                    Search for and select a patient to view their details and start an AI assessment
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default PatientSearch;
