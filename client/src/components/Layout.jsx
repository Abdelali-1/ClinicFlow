import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  IconButton,
  Avatar,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import MenuIcon from "@mui/icons-material/Menu";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PeopleIcon from "@mui/icons-material/People";
import EventIcon from "@mui/icons-material/Event";
import LogoutIcon from "@mui/icons-material/Logout";

const DRAWER_WIDTH = 256;
const ROLE_LABEL = { admin: "Administrateur", staff: "Personnel" };

const NAV = [
  { label: "Tableau de bord", path: "/", icon: <DashboardIcon /> },
  { label: "Patients", path: "/patients", icon: <PeopleIcon /> },
  { label: "Rendez-vous", path: "/appointments", icon: <EventIcon /> },
];

export default function Layout({ children }) {
  const auth = useAuth();
  const { user } = auth;
  const doLogout = auth.logOut ?? auth.logout; // works with either name

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  const confirmLogout = () => {
    setLogoutOpen(false);
    doLogout();
  };

  const sidebar = (
    <Box
      sx={{
        width: DRAWER_WIDTH,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#fff",
      }}
    >
      {/* logo */}
      <Box
        sx={{
          height: 72,
          px: 3,
          display: "flex",
          alignItems: "center",
          gap: 1.25,
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 2,
            bgcolor: "primary.main",
            color: "#fff",
            display: "grid",
            placeItems: "center",
          }}
        >
          <Box
            component="img"
            src="/favicon.svg"
            alt="Logo ClinicFlow"
            sx={{ width: 36, height: 36, borderRadius: 2 }}
          />
        </Box>
        <Typography
          variant="h5"
          sx={{ color: "text.primary", fontWeight: 800 }}
        >
          ClinicFlow
        </Typography>
      </Box>

      <Divider />

      <List sx={{ px: 2 }}>
        {NAV.map((item) => (
          <ListItemButton
            key={item.path}
            component={NavLink}
            to={item.path}
            end={item.path === "/"}
            onClick={() => setMobileOpen(false)}
            sx={{
              borderRadius: 2.5,
              mb: 0.75,
              py: 1.2,
              color: "text.primary",
              "& .MuiListItemIcon-root": { color: "text.secondary" },
              "&:hover": { backgroundColor: "primary.light" },
              "&.active": {
                backgroundColor: "primary.main",
                color: "#fff",
                "&:hover": { backgroundColor: "primary.dark" },
                "& .MuiListItemIcon-root": { color: "#fff" },
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 42 }}>{item.icon}</ListItemIcon>
            <ListItemText
              primary={item.label}
              slotProps={{ primary: { fontWeight: 700 } }}
            />
          </ListItemButton>
        ))}
      </List>

      <Box sx={{ flexGrow: 1 }} />

      {/* user card */}
      <Box
        sx={{
          m: 2,
          p: 1.75,
          borderRadius: 3,
          bgcolor: "#F3F5FB",
          border: "1px solid",
          borderColor: "divider",
          display: "flex",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        <Avatar
          sx={{ bgcolor: "primary.main", color: "#fff", fontWeight: 800 }}
        >
          {user?.fullName?.[0]?.toUpperCase()}
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Typography
            noWrap
            sx={{ color: "text.primary", fontWeight: 700, fontSize: 14 }}
          >
            {user?.fullName}
          </Typography>
          <Typography noWrap sx={{ color: "text.secondary", fontSize: 12 }}>
            {ROLE_LABEL[user?.role] || user?.role}
          </Typography>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        width: "100%",
        maxWidth: "100%",
        overflowX: "hidden",
        boxSizing: "border-box",
      }}
    >
      {/* TOP BAR */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
          height: 73,
          boxSizing: "border-box",
          bgcolor: "rgba(238,241,247,.92)",
          backdropFilter: "blur(10px)",
          color: "text.primary",
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Toolbar sx={{ minHeight: 72 }}>
          {isMobile && (
            <IconButton
              onClick={() => setMobileOpen((prev) => !prev)}
              edge="start"
              sx={{ mr: 1.5 }}
            >
              <MenuIcon />
            </IconButton>
          )}

          <Box sx={{ flexGrow: 1 }} />

          <Button
            variant="outlined"
            color="inherit"
            startIcon={<LogoutIcon />}
            onClick={() => setLogoutOpen(true)}
            sx={{
              "& .MuiButton-startIcon": { mr: isMobile ? 0 : 1 },
              minWidth: isMobile ? 44 : undefined,
            }}
          >
            {!isMobile && "Déconnexion"}
          </Button>
        </Toolbar>
      </AppBar>

      {/* DESKTOP SIDEBAR */}
      {!isMobile && (
        <Drawer
          variant="permanent"
          sx={{
            width: DRAWER_WIDTH,
            minWidth: DRAWER_WIDTH,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: DRAWER_WIDTH,
              boxSizing: "border-box",
              bgcolor: "#fff",
              overflowX: "hidden",
            },
          }}
        >
          {sidebar}
        </Drawer>
      )}

      {/* MOBILE SIDEBAR */}
      {isMobile && (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ "& .MuiDrawer-paper": { bgcolor: "#fff" } }}
        >
          {sidebar}
        </Drawer>
      )}

      {/* CONTENT */}
      <Box
        component="main"
        sx={{ flexGrow: 1, p: { xs: 2, md: 4 }, mt: 9, minWidth: 0 }}
      >
        {children}
      </Box>

      {/* LOGOUT POPUP */}
      <Dialog
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        maxWidth="xs"
        fullWidth
        aria-labelledby="logout-title"
      >
        <DialogTitle
          id="logout-title"
          sx={{ display: "flex", alignItems: "center", gap: 1.5 }}
        >
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: 2,
              bgcolor: "error.light",
              color: "error.main",
              display: "grid",
              placeItems: "center",
            }}
          >
            <LogoutIcon />
          </Box>
          Se déconnecter ?
        </DialogTitle>

        <DialogContent>
          <DialogContentText>
            Vous allez quitter votre session. Vous devrez vous reconnecter pour
            accéder à ClinicFlow.
          </DialogContentText>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button
            onClick={() => setLogoutOpen(false)}
            color="inherit"
            variant="outlined"
          >
            Annuler
          </Button>
          <Button
            onClick={confirmLogout}
            color="error"
            variant="contained"
            autoFocus
          >
            Se déconnecter
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
