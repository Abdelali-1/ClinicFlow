import { useCallback, useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import api, { errMsg } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import PatientForm from "../components/PatientForm";

import {
  Chip,
  Tooltip,
  Snackbar,
  Box,
  Typography,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Stack,
  Alert,
  CircularProgress,
  IconButton,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@mui/material";

import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SearchIcon from "@mui/icons-material/Search";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { useRealtimeEvent } from "../realtime/RealtimeContext.jsx";

export default function Patients() {
  const [openTooltipId, setOpenTooltipId] = useState(null);
  const [patientToDelete, setPatientToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const loadRequestRef = useRef(0);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState({
    items: [],
    total: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  /**
   * snackbar
   */
  const showSnackbar = (message, severity = "success") => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };
  const load = useCallback(async () => {
    const requestId = ++loadRequestRef.current;

    setLoading(true);

    try {
      const { data } = await api.get("/patients", {
        params: {
          search: search || undefined,
          page,
          limit: 10,
        },
      });

      // Ignore older requests
      if (requestId !== loadRequestRef.current) return;

      setData(data);
    } catch (err) {
      if (requestId === loadRequestRef.current) {
        showSnackbar(errMsg(err), "error");
      }
    } finally {
      if (requestId === loadRequestRef.current) {
        setLoading(false);
      }
    }
  }, [search, page]);

  useRealtimeEvent("patient:changed", load);

  useEffect(() => {
    const t = setTimeout(() => {
      load();
    }, 300);
    return () => clearTimeout(t);
  }, [load]);

  const handleSaved = async (message) => {
    setEditing(null);
    await load();
    showSnackbar(message, "success");
  };

  const remove = async () => {
    if (!patientToDelete) return;

    setDeleting(true);

    try {
      await api.delete(`/patients/${patientToDelete.id}`);

      setPatientToDelete(null);
      await load();

      showSnackbar("Patient supprimé avec succès.", "success");
    } catch (err) {
      showSnackbar(errMsg(err), "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Box>
      <Stack
        direction="row"
        sx={{
          mb: { xs: 2, sm: 3 },
          justifyContent: "space-between",
          alignItems: "center",
          gap: 1,
        }}
      >
        <Typography
          variant="h4"
          fontWeight="bold"
          sx={{
            fontSize: { xs: "1.25rem", sm: "1.5rem", md: "2.125rem" },
            whiteSpace: "nowrap",
          }}
        >
          Patients {data.total}
        </Typography>

        <Button
          variant="contained"
          size="small"
          startIcon={<AddIcon />}
          onClick={() => setEditing({})}
          sx={{
            fontSize: { xs: "0.7rem", sm: "0.875rem" },
            px: { xs: 1, sm: 2 },
            py: { xs: 0.75, sm: 1 },
            minWidth: "auto",
            whiteSpace: "nowrap",
            "& .MuiButton-startIcon": {
              mr: { xs: 0.5, sm: 1 },
            },
          }}
        >
          Ajouter un patient
        </Button>
      </Stack>
      <TextField
        fullWidth
        placeholder="Rechercher par nom ou cin"
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          },
        }}
        sx={{ mb: 3 }}
      />

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", p: 5 }}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper} sx={{ borderRadius: 2 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Nom complet</TableCell>
                <TableCell>CIN</TableCell>
                <TableCell>Téléphone</TableCell>
                <TableCell>Date de naissance</TableCell>
                <TableCell>Rendez-vous</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.items.map((p) => (
                <TableRow key={p.id} hover>
                  <TableCell>{p.fullName}</TableCell>
                  <TableCell>{p.cin}</TableCell>
                  <TableCell>{p.phone}</TableCell>
                  <TableCell>{p.birthDate}</TableCell>
                  <TableCell>
                    {p.appointmentsCount === 0 ? (
                      <Chip size="small" variant="outlined" label="Aucun" />
                    ) : (
                      <Tooltip
                        title={`${p.confirmedCount} confirmé(s) sur ${p.appointmentsCount}`}
                        arrow
                        placement="top"
                        open={openTooltipId === p.id}
                        onOpen={() => setOpenTooltipId(p.id)}
                        onClose={() => setOpenTooltipId(null)}
                        disableHoverListener={false}
                      >
                        <Chip
                          size="small"
                          label={`${p.appointmentsCount} RDV`}
                          color={p.confirmedCount > 0 ? "success" : "warning"}
                          onClick={() =>
                            setOpenTooltipId((current) =>
                              current === p.id ? null : p.id,
                            )
                          }
                          sx={{
                            cursor: "pointer",
                            "&:hover": {
                              backgroundColor: (theme) =>
                                p.confirmedCount > 0
                                  ? theme.palette.success.main
                                  : theme.palette.warning.main,
                            },
                          }}
                        />
                      </Tooltip>
                    )}
                  </TableCell>
                  <TableCell align="right">
                    <Stack
                      direction="row"
                      spacing={1}
                      sx={{ justifyContent: "flex-end" }}
                    >
                      <IconButton
                        color="success"
                        onClick={() => navigate(`/patients/${p.id}`)}
                        title="view"
                      >
                        <VisibilityIcon />
                      </IconButton>

                      <IconButton
                        color="primary"
                        onClick={() => setEditing(p)}
                        title="Modifier"
                      >
                        <EditIcon />
                      </IconButton>

                      {user?.role === "admin" && (
                        <IconButton
                          color="error"
                          onClick={() => setPatientToDelete(p)}
                          title="Supprimer"
                        >
                          <DeleteIcon />
                        </IconButton>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
              {!data.items.length && (
                <TableRow>
                  <TableCell colSpan={5} align="center">
                    aucun patient trouvé
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <Stack
        direction="row"
        spacing={3}
        sx={{ mt: 3, justifyContent: "space-between", alignItems: "center" }}
      >
        <Button
          variant="outlined"
          disabled={page <= 1 || loading}
          onClick={() => setPage((prev) => prev - 1)}
        >
          Précédent
        </Button>

        <Typography>
          Page {page} / {data.totalPages}
        </Typography>

        <Button
          variant="outlined"
          disabled={page >= data.totalPages || loading}
          onClick={() => setPage((prev) => prev + 1)}
        >
          Suivant
        </Button>
      </Stack>
      {editing !== null && (
        <PatientForm
          patient={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={handleSaved}
        />
      )}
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
        open={Boolean(patientToDelete)}
        onClose={() => {
          if (!deleting) setPatientToDelete(null);
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>Confirmer la suppression</DialogTitle>

        <DialogContent>
          <DialogContentText>
            Voulez-vous vraiment supprimer le patient{" "}
            <strong>{patientToDelete?.fullName}</strong> ?
            <br />
            Tous ses rendez-vous seront également supprimés.
            <br />
            Cette action est irréversible.
          </DialogContentText>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button
            onClick={() => setPatientToDelete(null)}
            disabled={deleting}
            color="inherit"
          >
            Annuler
          </Button>

          <Button
            onClick={remove}
            color="error"
            variant="contained"
            disabled={deleting}
          >
            {deleting ? "Suppression..." : "Supprimer"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
