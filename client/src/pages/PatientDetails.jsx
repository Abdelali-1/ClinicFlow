import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import api, { errMsg } from "../api/client.js";

import {
  Snackbar,
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Grid,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Alert,
  CircularProgress,
  Chip,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@mui/material";

import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PersonIcon from "@mui/icons-material/Person";
import EventIcon from "@mui/icons-material/Event";
import PhoneIcon from "@mui/icons-material/Phone";
import EmailIcon from "@mui/icons-material/Email";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import AccessTimeIcon from "@mui/icons-material/AccessTime";

export default function PatientDetails() {
  const [cancelDialog, setCancelDialog] = useState({
    open: false,
    appointment: null,
  });

  const [cancelling, setCancelling] = useState(false);
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [appts, setAppts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const showSnackbar = (message, severity = "success") => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };
  useEffect(() => {
    let active = true;

    const loadDetails = async () => {
      setLoading(true);
      try {
        const [patientResponse, appointmentsResponse] = await Promise.all([
          api.get(`/patients/${id}`),
          api.get("/appointments", {
            params: {
              patientId: id,
              _ts: Date.now(),
            },
          }),
        ]);

        if (!active) return;

        setPatient(patientResponse.data.patient ?? patientResponse.data);
        const appointmentsData = appointmentsResponse.data;

        const appointments = Array.isArray(appointmentsData)
          ? appointmentsData
          : Array.isArray(appointmentsData.items)
            ? appointmentsData.items
            : [];

        setAppts(appointments);
      } catch (err) {
        if (active) {
          showSnackbar(errMsg(err), "error");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadDetails();

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "50vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  if (!patient) {
    return <Alert severity="warning">Patient introuvable.</Alert>;
  }
  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleString("fr-FR");
  };
  const getStatusLabel = (status) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
        return "Confirmé";
      case "pending":
        return "En attente";
      case "cancelled":
        return "Annulé";
      default:
        return status;
    }
  };
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "confirmed":
        return "success";
      case "pending":
        return "warning";
      case "cancelled":
        return "error";
      default:
        return "default";
    }
  };
  const openCancelDialog = (appointment) => {
    setCancelDialog({
      open: true,
      appointment,
    });
  };

  const closeCancelDialog = () => {
    if (cancelling) return;

    setCancelDialog({
      open: false,
      appointment: null,
    });
  };

  const handleCancelAppointment = async () => {
    const appointment = cancelDialog.appointment;

    if (!appointment) return;

    setCancelling(true);

    try {
      await api.patch(`/appointments/${appointment.id}/status`, {
        status: "cancelled",
      });

      setAppts((prev) =>
        prev.map((a) =>
          a.id === appointment.id ? { ...a, status: "cancelled" } : a,
        ),
      );

      setCancelDialog({
        open: false,
        appointment: null,
      });

      showSnackbar("Rendez-vous annulé avec succès.", "success");
    } catch (err) {
      showSnackbar(errMsg(err), "error");
    } finally {
      setCancelling(false);
    }
  };
  return (
    <Box>
      <Button
        component={Link}
        to="/patients"
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 3 }}
      >
        Retour aux patients
      </Button>

      <Stack direction="row" spacing={2} sx={{ mb: 3, alignItems: "center" }}>
        <PersonIcon color="primary" sx={{ fontSize: 40 }} />

        <Box>
          <Typography variant="h4" fontWeight="bold">
            {patient.fullName}
          </Typography>

          <Typography color="text.secondary">
            Informations du patient
          </Typography>
        </Box>
      </Stack>

      {/* { patients } */}
      <Card
        sx={{
          borderRadius: 2,
          mb: 2,
          border: "1px solid",
          borderColor: "divider",
          boxShadow: "0 2px 10px rgba(0,0,0,0.04)",
        }}
      >
        <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
          <Stack
            direction="row"
            spacing={1}
            sx={{ mb: 1.5, alignItems: "center" }}
          >
            <PersonIcon color="primary" fontSize="small" />

            <Typography variant="subtitle1" fontWeight="bold">
              Informations personnelles
            </Typography>
          </Stack>

          <Divider sx={{ mb: 1.5 }} />

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
              gap: 1,
            }}
          >
            {[
              {
                label: "Nom complet",
                value: patient.fullName,
                icon: <PersonIcon fontSize="small" />,
              },
              {
                label: "CIN",
                value: patient.cin,
                icon: <PersonIcon fontSize="small" />,
              },
              {
                label: "Téléphone",
                value: patient.phone,
                icon: <PhoneIcon fontSize="small" />,
              },
              {
                label: "email",
                value: patient.email,
                icon: <EmailIcon fontSize="small" />,
              },
              {
                label: "Date de naissance",
                value: patient.birthDate || "-",
                icon: <CalendarMonthIcon fontSize="small" />,
              },
              {
                label: "Adresse",
                value: patient.address || "-",
                icon: <LocationOnIcon fontSize="small" />,
              },
              {
                label: "Date de création",
                value: formatDate(patient.createdAt),
                icon: <AccessTimeIcon fontSize="small" />,
              },
            ].map((item) => (
              <Box
                key={item.label}
                sx={{
                  p: 1,
                  borderRadius: 1.5,
                  bgcolor: "action.hover",
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  minWidth: 0,
                }}
              >
                <Box sx={{ color: "primary.main", display: "flex" }}>
                  {item.icon}
                </Box>

                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="caption" color="text.secondary">
                    {item.label}
                  </Typography>
                  <Typography
                    variant="body2"
                    fontWeight="600"
                    noWrap
                    title={String(item.value)}
                  >
                    {item.value}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>

      {/* Appointments */}

      <Stack direction="row" spacing={1} sx={{ mb: 2, alignItems: "center" }}>
        <EventIcon color="primary" />

        <Typography variant="h5" fontWeight="bold">
          Rendez-vous ({appts.length})
        </Typography>
      </Stack>

      <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Statut</TableCell>
              <TableCell>Motif</TableCell>
              <TableCell>Notes</TableCell>
              <TableCell align="center">Action</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {appts.map((a) => (
              <TableRow key={a.id} hover>
                <TableCell>{formatDate(a.appointmentDate)}</TableCell>

                <TableCell>
                  <Chip
                    label={getStatusLabel(a.status)}
                    color={getStatusColor(a.status)}
                    size="small"
                  />
                </TableCell>

                <TableCell>{a.reason || "-"}</TableCell>

                <TableCell>{a.notes || "-"}</TableCell>
                <TableCell align="center">
                  {new Date(a.appointmentDate).getTime() > Date.now() &&
                    a.status?.toLowerCase() === "pending" && (
                      <Button
                        color="error"
                        size="small"
                        variant="outlined"
                        startIcon={<DeleteOutlineIcon />}
                        onClick={() => openCancelDialog(a)}
                      >
                        Annuler
                      </Button>
                    )}
                </TableCell>
              </TableRow>
            ))}

            {!appts.length && (
              <TableRow>
                <TableCell colSpan={4} sx={{ textAlign: "center" }}>
                  Aucun rendez-vous trouvé
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
      >
        <Alert
          severity={snackbar.severity}
          variant="filled"
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
      <Dialog
        open={cancelDialog.open}
        onClose={closeCancelDialog}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle fontWeight="bold">Annuler le rendez-vous ?</DialogTitle>

        <DialogContent>
          <DialogContentText>
            Voulez-vous vraiment annuler ce rendez-vous ? Cette action modifiera
            son statut en « Annulé ».
          </DialogContentText>

          {cancelDialog.appointment && (
            <Box
              sx={{
                mt: 2,
                p: 2,
                bgcolor: "action.hover",
                borderRadius: 2,
              }}
            >
              <Typography variant="body2">
                <strong>Date :</strong>{" "}
                {formatDate(cancelDialog.appointment.appointmentDate)}
              </Typography>

              <Typography variant="body2">
                <strong>Motif :</strong>{" "}
                {cancelDialog.appointment.reason || "-"}
              </Typography>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={closeCancelDialog}
            color="inherit"
            disabled={cancelling}
          >
            Retour
          </Button>

          <Button
            onClick={handleCancelAppointment}
            color="error"
            variant="contained"
            disabled={cancelling}
            startIcon={
              cancelling ? (
                <CircularProgress size={16} color="inherit" />
              ) : (
                <DeleteOutlineIcon />
              )
            }
          >
            {cancelling ? "Annulation..." : "Confirmer l'annulation"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
