import { useCallback, useState, useEffect, useRef } from "react";
import api, { errMsg } from "../api/client.js";
import { useNavigate } from "react-router-dom";
import { useRealtimeEvent } from "../realtime/RealtimeContext.jsx";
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
  ClickAwayListener,
  Tooltip,
  IconButton,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import EventIcon from "@mui/icons-material/Event";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
// --------------------------------------------------
// Helpers
// --------------------------------------------------

const pad = (n) => String(n).padStart(2, "0");

const toLocalDate = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const minDate = () => toLocalDate(new Date());

const maxDate = () => {
  const date = new Date();
  date.setDate(date.getDate() + 15);
  return toLocalDate(date);
};

const getWeekday = (date) => {
  if (!date) return -1;

  const [year, month, day] = date.split("-").map(Number);

  return new Date(year, month - 1, day).getDay();
};

// Generate available slots every 30 minutes.
const getAvailableSlots = (date) => {
  if (!date) return [];

  const weekday = getWeekday(date);

  // Sunday is closed.
  if (weekday === 0) return [];

  // Saturday closes at 13:00.
  // Monday-Friday close at 18:00.
  const closingTime = weekday === 6 ? 13 * 60 : 18 * 60;

  const slots = [];

  for (let minutes = 9 * 60; minutes < closingTime; minutes += 30) {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;

    const time = `${pad(hours)}:${pad(remainingMinutes)}`;

    const slotDate = new Date(`${date}T${time}:00`);

    // Hide past slots, including earlier slots today.
    if (slotDate.getTime() > Date.now()) {
      slots.push(time);
    }
  }

  return slots;
};

// Validate selected date and time.
const isClinicTimeAllowed = (date, time) => {
  if (!date || !time) return false;

  const weekday = getWeekday(date);

  // Sunday is closed.
  if (weekday === 0) return false;

  const [hours, minutes] = time.split(":").map(Number);

  // Only 00 or 30 minutes are allowed.
  if (![0, 30].includes(minutes)) return false;

  const totalMinutes = hours * 60 + minutes;

  // Saturday: 09:00–12:30.
  if (weekday === 6) {
    return totalMinutes >= 540 && totalMinutes < 780;
  }

  // Monday-Friday: 09:00–17:30.
  return totalMinutes >= 540 && totalMinutes < 1080;
};

// --------------------------------------------------
// Constants
// --------------------------------------------------

const STATUS = [
  { value: "pending", label: "En attente" },
  { value: "confirmed", label: "Confirmé" },
  { value: "cancelled", label: "Annulé" },
];

const emptyForm = {
  patientId: "",
  date: "",
  time: "",
  reason: "",
  notes: "",
  status: "pending",
};

// --------------------------------------------------
// Component
// --------------------------------------------------

export default function Appointments() {
  const navigate = useNavigate();
  const loadRequestRef = useRef(0);
  const dateInputRef = useRef(null);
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

  const [confirmStatus, setConfirmStatus] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // --------------------------------------------------
  // Snackbar
  // --------------------------------------------------

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  // --------------------------------------------------
  // Load appointments
  // --------------------------------------------------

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

        // Ignore older requests that finish late.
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
  useRealtimeEvent(["appointment:created", "appointment:status"], load);
  
  useEffect(() => {
    load();
  }, [load]);

  // --------------------------------------------------
  // Load patients
  // --------------------------------------------------

  useEffect(() => {
    let active = true;

    const loadPatients = async () => {
      try {
        const { data } = await api.get("/patients", {
          params: {
            limit: 100,
            _ts: Date.now(),
          },
        });

        if (active) {
          setPatients(data.items || []);
        }
      } catch (err) {
        if (active) {
          showSnackbar(errMsg(err), "error");
        }
      }
    };

    loadPatients();

    const handleFocus = () => loadPatients();

    window.addEventListener("focus", handleFocus);

    return () => {
      active = false;
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  // --------------------------------------------------
  // Form helpers
  // --------------------------------------------------

  const set = (key) => (e) => {
    setForm((prev) => ({
      ...prev,
      [key]: e.target.value,
    }));
  };

  const handleDateChange = (e) => {
    const selectedDate = e.target.value;

    setForm((prev) => ({
      ...prev,
      date: selectedDate,
      time: "",
    }));
  };

  // --------------------------------------------------
  // Create appointment
  // --------------------------------------------------

  const create = async (e) => {
    e.preventDefault();

    if (!form.patientId) {
      showSnackbar("Veuillez sélectionner un patient.", "warning");
      return;
    }

    if (!form.date || !form.time) {
      showSnackbar("Veuillez sélectionner une date et une heure.", "warning");
      return;
    }

    if (!isClinicTimeAllowed(form.date, form.time)) {
      showSnackbar(
        "Impossible de créer ce rendez-vous : le cabinet est fermé à cette date ou à cette heure.",
        "warning",
      );
      return;
    }

    const appointmentDate = new Date(`${form.date}T${form.time}:00`);

    if (
      Number.isNaN(appointmentDate.getTime()) ||
      appointmentDate.getTime() <= Date.now()
    ) {
      showSnackbar(
        "Veuillez sélectionner une date et une heure futures.",
        "warning",
      );
      return;
    }

    const payload = {
      patientId: form.patientId,
      appointmentDate: appointmentDate.toISOString(),
      reason: form.reason.trim(),
      notes: form.notes.trim() || null,
      status: form.status,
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

  // --------------------------------------------------
  // Change appointment status
  // --------------------------------------------------

  const handleStatusChange = (appointment, newStatus) => {
    if (newStatus === appointment.status) return;

    setConfirmStatus({
      id: appointment.id,
      status: newStatus,
    });
  };

  const changeStatus = async () => {
    if (!confirmStatus || statusUpdating) return;

    const { id, status } = confirmStatus;

    setStatusUpdating(true);
    setConfirmStatus(null);

    // Invalidate older GET requests.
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

  // --------------------------------------------------
  // Status helpers
  // --------------------------------------------------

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

  // Recalculate slots whenever the selected date changes.
  const availableSlots = getAvailableSlots(form.date);

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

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
          {/* Patient */}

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

          {/* Date */}

          <TextField
            label="Date du rendez-vous"
            type="date"
            value={form.date}
            inputRef={dateInputRef}
            onChange={handleDateChange}
            onClick={() => {
              try {
                dateInputRef.current?.showPicker?.();
              } catch {
                dateInputRef.current?.focus();
              }
            }}
            size="small"
            required
            fullWidth
            slotProps={{
              inputLabel: {
                shrink: true,
              },
              htmlInput: {
                min: minDate(),
                max: maxDate(),
              },
            }}
          />
          {/* Time slots */}

          <TextField
            select
            label="Heure du rendez-vous"
            value={form.time}
            onChange={set("time")}
            required
            fullWidth
            size="small"
            disabled={!form.date}
            slotProps={{
              inputLabel: {
                shrink: true,
              },
              select: {
                displayEmpty: true,
                renderValue: (selected) => {
                  if (!selected) {
                    if (!form.date) {
                      return "Sélectionnez d'abord une date";
                    }

                    if (availableSlots.length === 0) {
                      return "Aucun créneau disponible";
                    }

                    return "Sélectionnez une heure";
                  }

                  return selected;
                },
              },
            }}
          >
            {availableSlots.length === 0 ? (
              <MenuItem value="" disabled>
                Aucun créneau disponible
              </MenuItem>
            ) : (
              [
                <MenuItem key="placeholder" value="" disabled>
                  Sélectionnez une heure
                </MenuItem>,

                ...availableSlots.map((time) => (
                  <MenuItem key={time} value={time}>
                    {time}
                  </MenuItem>
                )),
              ]
            )}
          </TextField>

          {/* Reason */}

          <TextField
            label="Motif"
            value={form.reason}
            onChange={set("reason")}
            required
            fullWidth
            size="small"
          />

          {/* Notes */}

          <TextField
            label="Notes (optionnelles)"
            value={form.notes}
            onChange={set("notes")}
            fullWidth
            size="small"
          />

          {/* Status */}

          <TextField
            select
            label="Statut"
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

          {/* Submit */}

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
                      <Box  sx={{display:"flex", alignItems:"center", gap:1}}>
                        <Typography
                          component="button"
                          onClick={() => navigate(`/patients/${a.patientId}`)}
                          sx={{
                            border: 0,
                            background: "transparent",
                            padding: 0,
                            color: "primary.main",
                            fontSize: "0.875rem",
                            fontWeight: 600,
                            cursor: "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.5,
                            "&:hover": {
                              textDecoration: "underline",
                              color: "primary.dark",
                            },
                          }}
                        >
                          {a.patientName}
                          <OpenInNewRoundedIcon sx={{ fontSize: 15 }} />
                        </Typography>

                        {a.source === "online" && (
                          <Chip
                            size="small"
                            label="En ligne"
                            color="info"
                            variant="outlined"
                          />
                        )}
                      </Box>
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
            </strong>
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
