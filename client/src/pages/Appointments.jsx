import { useCallback, useState, useEffect, useRef } from "react";
import api, { errMsg } from "../api/client.js";

import {
  Snackbar,
  Box,
  Typography,
  Button,
  TextField,
  MenuItem,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Alert,
  Stack,
  CircularProgress,
  Select,
  FormControl,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import EventIcon from "@mui/icons-material/Event";
import Tooltip from "@mui/material/Tooltip";
import IconButton from "@mui/material/IconButton";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ClickAwayListener from "@mui/material/ClickAwayListener";
const isClinicTimeAllowed = (value) => {
  if (!value) return false;

  const [datePart, timePart] = value.split("T");
  if (!datePart || !timePart) return false;

  const [year, month, day] = datePart.split("-").map(Number);
  const [hours, minutes] = timePart.split(":").map(Number);

  const weekday = new Date(year, month - 1, day).getDay();
  const totalMinutes = hours * 60 + minutes;

  // Sunday is closed
  if (weekday === 0) return false;

  // Saturday: 09:00–13:00
  if (weekday === 6) {
    return totalMinutes >= 540 && totalMinutes < 780;
  }

  // Monday–Friday: 09:00–18:00
  return totalMinutes >= 540 && totalMinutes < 1080;
};

const pad = (n) => String(n).padStart(2, "0");

// "YYYY-MM-DDTHH:mm" in LOCAL time, the format datetime-local expects
const toLocalInput = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

const minDateTime = () => toLocalInput(new Date());

const maxDateTime = () => {
  const d = new Date();
  d.setDate(d.getDate() + 15);
  return toLocalInput(d);
};

// opens the calendar when the user clicks anywhere in a date field
const openPicker = (e) => {
  try {
    e.currentTarget.showPicker?.();
  } catch {
    /* browser without showPicker: the native icon still works */
  }
};

const STATUS = [
  { value: "pending", label: "En attente" },
  { value: "confirmed", label: "Confirmé" },
  { value: "cancelled", label: "Annulé" },
];

const emptyForm = {
  patientId: "",
  appointmentDate: "",
  reason: "",
  notes: "",
  status: "pending",
};

// remember that the user is typing with the keyboard
const markTyping = (e) => {
  e.currentTarget.dataset.typing = "1";
};
const clearTyping = (e) => {
  delete e.currentTarget.dataset.typing;
};

export default function Appointments() {
  const loadRequestRef = useRef(0);
  const [openTooltipId, setOpenTooltipId] = useState(null);
  const [items, setItems] = useState([]);
  const [patients, setPatients] = useState([]);

  const [filters, setFilters] = useState({
    date: "",
    status: "",
  });

  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Status confirmation dialog
  const [confirmStatus, setConfirmStatus] = useState(null); // { id, status }
  const [statusUpdating, setStatusUpdating] = useState(false);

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

  const load = useCallback(
    async ({ silent = false } = {}) => {
      const requestId = ++loadRequestRef.current;

      if (!silent) setLoading(true);

      try {
        const { data } = await api.get("/appointments", {
          params: {
            date: filters.date || undefined,
            status: filters.status || undefined,
            _ts: Date.now(),
          },
        });

        // Ignore an older request that finishes late.
        if (requestId !== loadRequestRef.current) return;

        setItems(data.items || []);
      } catch (err) {
        if (requestId === loadRequestRef.current) {
          showSnackbar(errMsg(err), "error");
        }
      } finally {
        if (requestId === loadRequestRef.current && !silent) {
          setLoading(false);
        }
      }
    },
    [filters],
  );

  // Reload when filters change
  useEffect(() => {
    load();
  }, [load]);

  // Load patients
  useEffect(() => {
    const loadPatients = async () => {
      try {
        const { data } = await api.get("/patients", {
          params: {
            limit: 100,
            _ts: Date.now(),
          },
        });

        setPatients(data.items || []);
      } catch (err) {
        showSnackbar(errMsg(err), "error");
      }
    };

    loadPatients();

    // Refresh when the user returns to this page
    const handleFocus = () => loadPatients();
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  // Update form fields
  const set = (key) => (e) => {
    setForm((prev) => ({
      ...prev,
      [key]: e.target.value,
    }));
  };

  // Create appointment
  const create = async (e) => {
    e.preventDefault();

    const date = new Date(form.appointmentDate);
    if (!isClinicTimeAllowed(form.appointmentDate)) {
      showSnackbar(
        "Impossible de créer ce rendez-vous : le cabinet est fermé à cette date ou à cette heure.",
        "warning",
      );
      return;
    }
    if (!form.appointmentDate || Number.isNaN(date.getTime())) {
      showSnackbar(
        "Veuillez saisir une date de rendez-vous valide.",
        "warning",
      );
      return;
    }

    const payload = {
      ...form,
      appointmentDate: date.toISOString(),
      notes: form.notes || null,
    };

    setSaving(true);

    try {
      await api.post("/appointments", payload);

      setForm(emptyForm);
      await load();
      showSnackbar("Rendez-vous créé avec succès.", "success");
    } catch (err) {
      showSnackbar(errMsg(err), "error");
    } finally {
      setSaving(false);
    }
  };

  // Open the confirmation dialog
  const handleStatusChange = (appointment, newStatus) => {
    if (newStatus === appointment.status) return;
    setConfirmStatus({ id: appointment.id, status: newStatus });
  };

  // Confirmed in the dialog: send the change
  const changeStatus = async () => {
    if (!confirmStatus || statusUpdating) return;

    const { id, status } = confirmStatus;

    setStatusUpdating(true);
    setConfirmStatus(null);

    // Invalidate older GET requests
    loadRequestRef.current++;

    try {
      const { data } = await api.patch(`/appointments/${id}/status`, {
        status,
      });

      const updated = data?.appointment;

      if (!updated || updated.id !== id || updated.status !== status) {
        throw new Error(
          `Update non confirmé. Statut reçu : ${updated?.status ?? "inconnu"}`,
        );
      }

      setItems((prev) =>
        prev.map((appointment) =>
          appointment.id === id
            ? { ...appointment, status: updated.status }
            : appointment,
        ),
      );

      showSnackbar("Statut du rendez-vous mis à jour avec succès.", "success");
    } catch (err) {
      await load();
      showSnackbar(errMsg(err), "error");
    } finally {
      setStatusUpdating(false);
    }
  };

  // Status colors
  const getStatusColor = (status) => {
    switch (status) {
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
  const toggleTooltip = (id) => {
    setOpenTooltipId((current) => (current === id ? null : id));
  };
  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      {/* Header */}
      <Stack direction="row" spacing={1} sx={{ mb: 3, alignItems: "center" }}>
        <EventIcon color="primary" fontSize="large" />

        <Typography variant="h5" fontWeight="bold">
          Rendez-vous
        </Typography>
      </Stack>

      {/* Create appointment form */}
      <Paper
        component="form"
        onSubmit={create}
        elevation={0}
        sx={{
          p: 2.5,
          mb: 3,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
        }}
      >
        <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>
          Créer un rendez-vous
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              lg: "repeat(3, 1fr)",
            },
            gap: 2,
          }}
        >
          <TextField
            select
            label="Patient"
            value={form.patientId}
            onChange={set("patientId")}
            required
            fullWidth
            size="small"
          >
            {patients.map((p) => (
              <MenuItem key={p.id} value={p.id}>
                {p.fullName} ({p.cin})
              </MenuItem>
            ))}
          </TextField>

          <TextField
            label="Date du rendez-vous"
            type="datetime-local"
            value={form.appointmentDate}
            onChange={(e) => {
              const value = e.target.value;

              if (value && !isClinicTimeAllowed(value)) {
                showSnackbar(
                  "Horaires autorisés : lundi-vendredi 09h-18h, samedi 09h-13h. Dimanche fermé.",
                  "warning",
                );
                return;
              }

              setForm((prev) => ({
                ...prev,
                appointmentDate: value,
              }));
            }}
            size="small"
            required
            fullWidth
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: {
                min: minDateTime(),
                max: maxDateTime(),
                onClick: (e) => {
                  clearTyping(e);
                  openPicker(e);
                },
                onFocus: clearTyping,
                onKeyDown: markTyping,
              },
            }}
          />

          <TextField
            label="Motif"
            value={form.reason}
            onChange={set("reason")}
            required
            fullWidth
            size="small"
          />

          <TextField
            label="Notes (optionnelles)"
            value={form.notes}
            onChange={set("notes")}
            fullWidth
            size="small"
          />

          <TextField
            select
            label="Status"
            value={form.status}
            onChange={set("status")}
            fullWidth
            size="small"
          >
            {STATUS.map((s) => (
              <MenuItem key={s.value} value={s.value}>
                {s.label}
              </MenuItem>
            ))}
          </TextField>

          <Button
            type="submit"
            variant="contained"
            startIcon={<AddIcon />}
            disabled={saving}
            sx={{ minHeight: 40 }}
          >
            {saving ? "Création..." : "Créer un rendez-vous"}
          </Button>
        </Box>
      </Paper>

      {/* Filters */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 2,
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
        }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={3}
          sx={{ alignItems: "center" }}
        >
          <TextField
            label="Filtrer par date"
            type="date"
            value={filters.date}
            sx={{
              minWidth: { xs: "100%", sm: 170 },
              width: { xs: "100%", sm: "auto" },
              flex: { xs: "unset", sm: 5 },
            }}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                date: e.target.value,
              }))
            }
            size="small"
            slotProps={{
              inputLabel: { shrink: true },
            }}
          />

          <TextField
            select
            label="Filtrer par statut"
            value={filters.status}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                status: e.target.value,
              }))
            }
            size="small"
            sx={{
              minWidth: { xs: "100%", sm: 170 },
              width: { xs: "100%", sm: "auto" },
              flex: { xs: "unset", sm: 5 },
            }}
          >
            <MenuItem value="">Tous les statuts</MenuItem>

            {STATUS.map((s) => (
              <MenuItem key={s.value} value={s.value}>
                {s.label}
              </MenuItem>
            ))}
          </TextField>

          <Button
            variant="outlined"
            color="inherit"
            sx={{
              minWidth: { xs: "100%", sm: 170 },
              width: { xs: "100%", sm: "auto" },
              flex: { xs: "unset", sm: 5 },
            }}
            startIcon={<RestartAltIcon />}
            onClick={() => setFilters({ date: "", status: "" })}
          >
            Réinitialiser
          </Button>
        </Stack>
      </Paper>

      {/* Appointments table */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 2,
          overflowX: "auto",
        }}
      >
        <Table size="small">
          <TableHead>
            <TableRow sx={{ bgcolor: "action.hover" }}>
              <TableCell sx={{ fontWeight: "bold" }}>Date</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Patient</TableCell>
              <TableCell sx={{ fontWeight: "bold" }}>Motif</TableCell>
              <TableCell sx={{ fontWeight: "bold", textAlign: "center" }}>
                Statut
              </TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                  <CircularProgress size={28} />
                </TableCell>
              </TableRow>
            ) : (
              <>
                {items.map((a) => (
                  <TableRow key={a.id} hover>
                    <TableCell>
                      {new Date(a.appointmentDate).toLocaleString("fr-FR")}
                    </TableCell>

                    <TableCell>
                      {a.patientName}
                      {a.source === "online" && (
                        <Chip
                          size="small"
                          color="info"
                          label="En ligne"
                          sx={{ ml: 1 }}
                        />
                      )}
                    </TableCell>

                    <TableCell>{a.reason}</TableCell>

                    <TableCell align="center">
                      {a.status === "cancelled" ? (
                        <ClickAwayListener
                          onClickAway={() => setOpenTooltipId(null)}
                        >
                          <Tooltip
                            title="Ce rendez-vous est annulé définitivement. Vous ne pouvez plus modifier son statut."
                            arrow
                            placement="top"
                            open={openTooltipId === `cancelled-${a.id}`}
                            disableHoverListener
                            disableFocusListener
                            disableTouchListener
                          >
                            <Chip
                              label="Annulé"
                              color="default"
                              size="small"
                              variant="outlined"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleTooltip(`cancelled-${a.id}`);
                              }}
                              sx={{
                                minWidth: 90,
                                fontWeight: 600,
                                cursor: "pointer",
                              }}
                            />
                          </Tooltip>
                        </ClickAwayListener>
                      ) : a.hasConfirmedSameDay && a.status !== "confirmed" ? (
                        <ClickAwayListener
                          onClickAway={() => setOpenTooltipId(null)}
                        >
                          <Tooltip
                            title="Ce patient possède déjà un rendez-vous confirmé pour cette journée. Vous ne pouvez pas confirmer un autre rendez-vous."
                            arrow
                            placement="top"
                            open={openTooltipId === a.id}
                            onOpen={() => setOpenTooltipId(a.id)}
                            onClose={() => setOpenTooltipId(null)}
                            disableHoverListener={false}
                          >
                            <IconButton
                              size="small"
                              color="warning"
                              aria-label="Rendez-vous déjà confirmé ce jour"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleTooltip(a.id);
                              }}
                            >
                              <InfoOutlinedIcon />
                            </IconButton>
                          </Tooltip>
                        </ClickAwayListener>
                      ) : (
                        <FormControl size="small" sx={{ minWidth: 125 }}>
                          <Select
                            value={a.status}
                            disabled={statusUpdating}
                            onChange={(e) =>
                              handleStatusChange(a, e.target.value)
                            }
                            displayEmpty
                            sx={{
                              borderRadius: 5,
                              "& .MuiSelect-select": {
                                py: 0.5,
                                px: 1,
                              },
                              "& fieldset": {
                                border: "none",
                              },
                              bgcolor: "action.hover",
                            }}
                          >
                            {STATUS.map((s) => (
                              <MenuItem key={s.value} value={s.value}>
                                <Chip
                                  label={s.label}
                                  color={getStatusColor(s.value)}
                                  size="small"
                                  sx={{
                                    minWidth: 90,
                                    fontWeight: 600,
                                  }}
                                />
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      )}
                    </TableCell>
                  </TableRow>
                ))}

                {!items.length && (
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                      <Typography color="text.secondary">
                        Aucun rendez-vous trouvé
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Status confirmation dialog */}
      <Dialog
        open={Boolean(confirmStatus)}
        onClose={() => {
          if (!statusUpdating) setConfirmStatus(null);
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Confirmer le changement</DialogTitle>

        <DialogContent>
          <DialogContentText>
            Voulez-vous vraiment modifier le statut du rendez-vous en{" "}
            <strong>
              {STATUS.find((s) => s.value === confirmStatus?.status)?.label}
            </strong>{" "}
            ?
          </DialogContentText>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            color="inherit"
            disabled={statusUpdating}
            onClick={() => setConfirmStatus(null)}
          >
            Annuler
          </Button>

          <Button
            variant="contained"
            disabled={statusUpdating}
            onClick={changeStatus}
          >
            {statusUpdating ? (
              <CircularProgress size={22} color="inherit" />
            ) : (
              "Confirmer"
            )}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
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
    </Box>
  );
}
