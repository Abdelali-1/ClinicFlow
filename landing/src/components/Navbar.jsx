import { useState } from "react";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AppBar,
  Box,
  Button,
  Container,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Toolbar,
  Typography,
} from "@mui/material";
import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import { BACKOFFICE_URL, CLINIC_INFO } from "../data/clinicData.js";

const NAV_ITEMS = [
  { label: "Accueil", to: "/" },
  { label: "Soins & Services", to: "/services" },
  { label: "Équipe médicale", to: "/equipe" },
  { label: "Guide patient", to: "/guide-patient" },
  { label: "À propos", to: "/a-propos" },
  { label: "Contact", to: "/contact" },
];

export default function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { pathname } = useLocation();

  const isActive = (to) =>
    to === "/" ? pathname === "/" : pathname.startsWith(to);

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "rgba(255, 255, 255, 0.94)",
        backdropFilter: "blur(10px)",
        color: "text.primary",
        borderBottom: "1px solid",
        borderColor: "divider",
      }}
    >
      {/* Clinical top utility bar (Mayo-style audience & contact separation) */}
      <Box sx={{ bgcolor: "brand.midnight", color: "rgba(255,255,255,0.88)", py: 0.75, fontSize: 12.5 }}>
        <Container
          maxWidth="lg"
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 2.5 }}>
            <Box
              component="a"
              href={CLINIC_INFO.phoneHref}
              sx={{
                color: "#FFFFFF",
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: 0.75,
                fontWeight: 600,
                "&:hover": { color: "brand.sky" },
              }}
            >
              <PhoneOutlinedIcon sx={{ fontSize: 15, color: "brand.sky" }} />
              {CLINIC_INFO.phoneDisplay}
            </Box>

            <Box
              sx={{
                display: { xs: "none", md: "inline-flex" },
                alignItems: "center",
                gap: 0.65,
                color: "rgba(255,255,255,0.75)",
              }}
            >
              <PlaceOutlinedIcon sx={{ fontSize: 15 }} />
              Casablanca
            </Box>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", gap: 2.5 }}>
            <Box
              sx={{
                display: { xs: "none", sm: "inline-flex" },
                alignItems: "center",
                gap: 0.65,
                color: "rgba(255,255,255,0.78)",
              }}
            >
              <ScheduleOutlinedIcon sx={{ fontSize: 15 }} />
              Lun – Ven 09:00 – 18:00 · Sam 09:00 – 13:00
            </Box>

            <Box
              component="a"
              href={BACKOFFICE_URL}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                color: "brand.skySoft",
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: 0.5,
                fontWeight: 600,
                "&:hover": { color: "#FFFFFF" },
              }}
            >
              Espace équipe
              <OpenInNewRoundedIcon sx={{ fontSize: 13 }} />
            </Box>
          </Box>
        </Container>
      </Box>

      {/* Main navigation bar */}
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ minHeight: { xs: 64, md: 74 }, gap: 1.5 }}>
          <Box
            component={RouterLink}
            to="/"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              textDecoration: "none",
              color: "inherit",
              mr: 1,
            }}
          >
            <Box component="img" src="/favicon.svg" alt="ClinicFlow" sx={{ width: 36, height: 36 }} />
            <Box sx={{ lineHeight: 1 }}>
              <Typography
                sx={{
                  fontFamily: "'Fraunces Variable', Georgia, serif",
                  fontSize: { xs: 20, md: 23 },
                  fontWeight: 700,
                  color: "text.primary",
                  lineHeight: 1.05,
                }}
              >
                ClinicFlow
              </Typography>
              <Typography
                sx={{
                  fontSize: 10.5,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "text.secondary",
                  display: { xs: "none", sm: "block" },
                }}
              >
                Centre Médical
              </Typography>
            </Box>
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          {/* Desktop links */}
          <Box
            component="nav"
            aria-label="Navigation principale"
            sx={{ display: { xs: "none", lg: "flex" }, alignItems: "center", gap: 0.5, mr: 1 }}
          >
            {NAV_ITEMS.map(({ label, to }) => {
              const active = isActive(to);
              return (
                <Box key={to} sx={{ position: "relative" }}>
                  <Button
                    component={RouterLink}
                    to={to}
                    color="inherit"
                    sx={{
                      px: 1.5,
                      py: 1,
                      fontSize: 14,
                      fontWeight: active ? 700 : 500,
                      color: active ? "primary.main" : "text.primary",
                      "&:hover": {
                        bgcolor: "primary.light",
                        color: "primary.main",
                      },
                    }}
                  >
                    {label}
                  </Button>
                  {active && (
                    <Box
                      component={motion.div}
                      layoutId="navbar-active-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      sx={{
                        position: "absolute",
                        left: 12,
                        right: 12,
                        bottom: 2,
                        height: 2.5,
                        borderRadius: 2,
                        bgcolor: "primary.main",
                      }}
                    />
                  )}
                </Box>
              );
            })}
          </Box>

          <Button
            component={RouterLink}
            to="/rendez-vous"
            variant="contained"
            startIcon={<CalendarMonthOutlinedIcon sx={{ fontSize: 18 }} />}
            sx={{ px: { xs: 1.75, sm: 2.5 }, py: 1, whiteSpace: "nowrap" }}
          >
            <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
              Prendre rendez-vous
            </Box>
            <Box component="span" sx={{ display: { sm: "none" } }}>
              Rendez-vous
            </Box>
          </Button>

          <IconButton
            aria-label="Ouvrir le menu de navigation"
            onClick={() => setDrawerOpen(true)}
            sx={{
              display: { lg: "none" },
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
            }}
          >
            <MenuRoundedIcon />
          </IconButton>
        </Toolbar>
      </Container>

      {/* Mobile / Tablet clinical navigation drawer */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{
          sx: { width: { xs: "86vw", sm: 360 }, p: 2.5, bgcolor: "#FFFFFF" },
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box component="img" src="/favicon.svg" alt="" sx={{ width: 30, height: 30 }} />
            <Typography
              sx={{
                fontFamily: "'Fraunces Variable', Georgia, serif",
                fontWeight: 700,
                fontSize: 20,
                color: "text.primary",
              }}
            >
              ClinicFlow
            </Typography>
          </Box>
          <IconButton aria-label="Fermer le menu" onClick={() => setDrawerOpen(false)}>
            <CloseRoundedIcon />
          </IconButton>
        </Box>

        <Divider sx={{ mb: 1.5 }} />

        <List disablePadding sx={{ display: "grid", gap: 0.5 }}>
          {NAV_ITEMS.map(({ label, to }) => {
            const active = isActive(to);
            return (
              <ListItemButton
                key={to}
                component={RouterLink}
                to={to}
                onClick={() => setDrawerOpen(false)}
                selected={active}
                sx={{
                  borderRadius: 2,
                  "&.Mui-selected": {
                    bgcolor: "primary.light",
                    color: "primary.main",
                  },
                }}
              >
                <ListItemText
                  primary={label}
                  primaryTypographyProps={{ fontWeight: active ? 700 : 600, fontSize: 15 }}
                />
              </ListItemButton>
            );
          })}
        </List>

        <Divider sx={{ my: 2 }} />

        <Box sx={{ display: "grid", gap: 1.5 }}>
          <Button
            component={RouterLink}
            to="/rendez-vous"
            variant="contained"
            size="large"
            fullWidth
            onClick={() => setDrawerOpen(false)}
            startIcon={<CalendarMonthOutlinedIcon />}
          >
            Prendre rendez-vous
          </Button>

          <Button
            component="a"
            href={CLINIC_INFO.phoneHref}
            variant="outlined"
            size="large"
            fullWidth
            startIcon={<PhoneOutlinedIcon />}
          >
            Appeler : {CLINIC_INFO.phoneDisplay}
          </Button>

          <Button
            component="a"
            href={BACKOFFICE_URL}
            target="_blank"
            rel="noopener noreferrer"
            color="inherit"
            endIcon={<OpenInNewRoundedIcon fontSize="small" />}
            sx={{ justifyContent: "space-between", px: 1.5, color: "text.secondary" }}
          >
            Espace équipe médicale
          </Button>
        </Box>
      </Drawer>
    </AppBar>
  );
}
