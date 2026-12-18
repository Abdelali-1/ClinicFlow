import { useCallback, useEffect, useRef, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import {
  Alert,
  Avatar,
  Box,
  Button,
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
  useTheme,
} from "@mui/material";
import PeopleIcon from "@mui/icons-material/People";
import TodayIcon from "@mui/icons-material/Today";
import HourglassTopIcon from "@mui/icons-material/HourglassTop";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api, { errMsg } from "../api/client";
import {
  useRealtimeEvent,
  useRealtimeStatus,
} from "../realtime/RealtimeContext.jsx";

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

function Panel({ title, subtitle, children, sx }) {
  return (
    <Paper
      variant="outlined"
      sx={{ p: 2.5, borderRadius: 3, minWidth: 0, ...sx }}
    >
      <Typography variant="h6">{title}</Typography>
      {subtitle && (
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      )}
      <Box sx={{ mt: 2 }}>{children}</Box>
    </Paper>
  );
}

const Empty = () => (
  <Typography color="text.secondary" sx={{ py: 6, textAlign: "center" }}>
    Pas encore de données
  </Typography>
);

export default function Dashboard() {
  const theme = useTheme();
  const connected = useRealtimeStatus();
  const [stats, setStats] = useState(null);
  const [today, setToday] = useState([]);
  const [charts, setCharts] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const date = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
    try {
      const [s, a, c] = await Promise.all([
        api.get("/dashboard/stats"),
        api.get("/appointments", { params: { date } }),
        api.get("/dashboard/charts"),
      ]);
      setStats(s.data);
      setToday(a.data.items);
      setCharts(c.data);
      setError("");
    } catch (e) {
      setError(errMsg(e));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // refresh on live events (grouped, so a burst of events triggers one reload)
  const timer = useRef();
  useRealtimeEvent(
    ["appointment:created", "appointment:status", "patient:changed"],
    () => {
      clearTimeout(timer.current);
      timer.current = setTimeout(load, 400);
    },
  );
  useEffect(() => () => clearTimeout(timer.current), []);

  const C = {
    pending: theme.palette.warning.main,
    confirmed: theme.palette.success.main,
    cancelled: theme.palette.error.main,
    online: theme.palette.primary.main,
    staff: theme.palette.grey[500],
  };

  const total = charts
    ? charts.byStatus.pending +
      charts.byStatus.confirmed +
      charts.byStatus.cancelled
    : 0;
  const pct = (n) => (total ? Math.round((n / total) * 100) : 0);

  const daily = (charts?.daily || []).map((d) => ({
    ...d,
    label: `${d.day.slice(8, 10)}/${d.day.slice(5, 7)}`,
  }));
  const monthly = (charts?.patientsPerMonth || []).map((m) => ({
    ...m,
    label: new Date(`${m.month}-01T12:00:00`).toLocaleDateString("fr-FR", {
      month: "short",
    }),
  }));
  const statusData = charts
    ? Object.entries(charts.byStatus)
        .filter(([, n]) => n > 0)
        .map(([k, n]) => ({ key: k, name: STATUS_LABEL[k], value: n }))
    : [];
  const sourceData = charts
    ? [
        { key: "online", name: "En ligne", value: charts.bySource.online },
        {
          key: "staff",
          name: "Saisis par l’équipe",
          value: charts.bySource.staff,
        },
      ].filter((x) => x.value > 0)
    : [];

  const cards = [
    {
      label: "Total patients",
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
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <Typography variant="h4">Tableau de bord</Typography>
        <Chip
          size="small"
          icon={<FiberManualRecordIcon sx={{ fontSize: 12 }} />}
          color={connected ? "success" : "default"}
          label={connected ? "En direct" : "Hors ligne"}
        />
      </Box>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Aperçu de l’activité de la clinique
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box
        sx={{
          display: "grid",
          gap: 2,
          mb: 2,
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

      {/* rates and online requests waiting */}
      <Box
        sx={{
          display: "grid",
          gap: 2,
          mb: 3,
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
        }}
      >
        <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
          <Typography variant="body2" color="text.secondary">
            Demandes en ligne à traiter
          </Typography>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              mt: 0.5,
            }}
          >
            <Typography variant="h4">
              {charts ? charts.pendingOnline : <Skeleton width={40} />}
            </Typography>
            <Button
              component={RouterLink}
              to="/appointments"
              size="small"
              variant="outlined"
            >
              Voir
            </Button>
          </Box>
        </Paper>
        <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
          <Typography variant="body2" color="text.secondary">
            Taux de confirmation
          </Typography>
          <Typography variant="h4" sx={{ mt: 0.5, color: "success.main" }}>
            {charts ? (
              `${pct(charts.byStatus.confirmed)} %`
            ) : (
              <Skeleton width={60} />
            )}
          </Typography>
        </Paper>
        <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
          <Typography variant="body2" color="text.secondary">
            Taux d’annulation
          </Typography>
          <Typography variant="h4" sx={{ mt: 0.5, color: "error.main" }}>
            {charts ? (
              `${pct(charts.byStatus.cancelled)} %`
            ) : (
              <Skeleton width={60} />
            )}
          </Typography>
        </Paper>
      </Box>

      {/* charts */}
      <Box
        sx={{
          display: "grid",
          gap: 2,
          mb: 4,
          gridTemplateColumns: { xs: "1fr", lg: "2fr 1fr" },
        }}
      >
        <Panel
          title="Rendez-vous par jour"
          subtitle="6 jours passés et 7 jours à venir"
        >
          <Box sx={{ height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={daily}
                margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar
                  dataKey="confirmed"
                  name="Confirmés"
                  stackId="a"
                  fill={C.confirmed}
                />
                <Bar
                  dataKey="pending"
                  name="En attente"
                  stackId="a"
                  fill={C.pending}
                />
                <Bar
                  dataKey="cancelled"
                  name="Annulés"
                  stackId="a"
                  fill={C.cancelled}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </Panel>

        <Panel title="Répartition par statut">
          {statusData.length ? (
            <Box sx={{ height: 280 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={2}
                  >
                    {statusData.map((s) => (
                      <Cell key={s.key} fill={C[s.key]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          ) : (
            <Empty />
          )}
        </Panel>

        <Panel title="Nouveaux patients" subtitle="6 derniers mois">
          <Box sx={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthly}
                margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar
                  dataKey="count"
                  name="Nouveaux patients"
                  fill={theme.palette.primary.main}
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </Panel>

        <Panel title="Origine des rendez-vous">
          {sourceData.length ? (
            <Box sx={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sourceData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={85}
                  >
                    {sourceData.map((s) => (
                      <Cell key={s.key} fill={C[s.key]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          ) : (
            <Empty />
          )}
        </Panel>
      </Box>

      <Typography variant="h6" sx={{ mb: 1 }}>
        Rendez-vous d’aujourd’hui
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
                  Aucun rendez-vous aujourd’hui
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Paper>
    </>
  );
}
