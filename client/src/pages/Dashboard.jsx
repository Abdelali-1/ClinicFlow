import { useCallback, useEffect, useRef, useState } from "react";
import {
  Button,
  Snackbar,
  Alert,
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import PeopleIcon from "@mui/icons-material/People";
import TodayIcon from "@mui/icons-material/Today";
import HourglassTopIcon from "@mui/icons-material/HourglassTop";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import api, { errMsg } from "../api/client";

const STATUS_COLOR = {
  pending: "warning",
  confirmed: "success",
  cancelled: "error",
};
const STATUS_LABEL = {
  pending: "En attente",
  confirmed: "Confirmé",
  cancelled: "Annulé",
};

function StatCard({ label, value, icon, color }) {
  return (
    <Card>
      <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
        <Avatar
          sx={{
            bgcolor: `${color}.light`,
            color: `${color}.dark`,
            width: 52,
            height: 52,
          }}
        >
          {icon}
        </Avatar>
        <Box>
          <Typography variant="h4">
            {value ?? <Skeleton width={40} />}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {label}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const loadRequestRef = useRef(0);
  const [stats, setStats] = useState(null);
  const [today, setToday] = useState([]);

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const showSnackbar = useCallback((message, severity = "success") => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  }, []);

  const load = useCallback(async () => {
    const requestId = ++loadRequestRef.current;
    const date = new Date().toLocaleDateString("en-CA");

    try {
      const [s, a] = await Promise.all([
        api.get("/dashboard/stats", {
          headers: { "Cache-Control": "no-cache" },
          params: { _ts: Date.now() },
        }),
        api.get("/appointments", {
          headers: { "Cache-Control": "no-cache" },
          params: { date, _ts: Date.now() },
        }),
      ]);

      if (requestId !== loadRequestRef.current) return;

      setStats(s.data);
      setToday(a.data.items || []);
    } catch (e) {
      if (requestId === loadRequestRef.current) {
        showSnackbar(errMsg(e), "error");
      }
    }
  }, [showSnackbar]);

  useEffect(() => {
    load();

    const refresh = () => {
      if (document.visibilityState === "visible") load();
    };

    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);

    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [load]);

  const cards = [
    {
      label: "Total des patients",
      value: stats?.totalPatients,
      icon: <PeopleIcon />,
      color: "primary",
    },
    {
      label: "Rendez-vous du jour",
      value: stats?.todayAppointments,
      icon: <TodayIcon />,
      color: "info",
    },
    {
      label: "En attente",
      value: stats?.pending,
      icon: <HourglassTopIcon />,
      color: "warning",
    },
    {
      label: "Confirmés",
      value: stats?.confirmed,
      icon: <CheckCircleIcon />,
      color: "success",
    },
  ];

  return (
    <>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4">Tableau de bord</Typography>
          <Typography color="text.secondary">
            Aperçu de l'activité de la clinique
          </Typography>
        </Box>

        <Button variant="outlined" startIcon={<RefreshIcon />} onClick={load}>
          Actualiser
        </Button>
      </Box>

      <Box
        sx={{
          display: "grid",
          gap: 2,
          mb: 4,
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            lg: "repeat(4, 1fr)",
          },
        }}
      >
        {cards.map((c) => (
          <StatCard key={c.label} {...c} />
        ))}
      </Box>

      <Typography variant="h6" sx={{ mb: 1 }}>
        Rendez-vous d'aujourd'hui
      </Typography>
      <Paper sx={{ overflowX: "auto" }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Heure</TableCell>
              <TableCell>Patient</TableCell>
              <TableCell>Motif</TableCell>
              <TableCell>Statut</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {today.map((a) => (
              <TableRow key={a.id} hover>
                <TableCell>
                  {new Date(a.appointmentDate).toLocaleTimeString("fr-FR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </TableCell>
                <TableCell>{a.patientName}</TableCell>
                <TableCell>{a.reason}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    label={STATUS_LABEL[a.status]}
                    color={STATUS_COLOR[a.status]}
                  />
                </TableCell>
              </TableRow>
            ))}
            {!today.length && (
              <TableRow>
                <TableCell
                  colSpan={4}
                  align="center"
                  sx={{ py: 4, color: "text.secondary" }}
                >
                  Aucun rendez-vous aujourd'hui
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>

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
    </>
  );
}
