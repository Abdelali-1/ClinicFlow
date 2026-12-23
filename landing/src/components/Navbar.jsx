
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
  Tooltip,
} from "@mui/material";

import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import PlaceOutlinedIcon from "@mui/icons-material/PlaceOutlined";
import ScheduleOutlinedIcon from "@mui/icons-material/ScheduleOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";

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

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "rgba(255,255,255,0.96)",
        backdropFilter: "blur(12px)",
        color: "text.primary",
        borderBottom: "1px solid",
        borderColor: "divider",
        zIndex: (theme) => theme.zIndex.drawer - 1,
      }}
    >
      {/* TOP CONTACT BAR */}
      <Box
        sx={{
          bgcolor: "brand.midnight",
          color: "rgba(255,255,255,0.88)",
          py: 0.75,
          fontSize: 12,
        }}
      >
        <Container
          maxWidth="lg"
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Box
            component="a"
            href={CLINIC_INFO.phoneHref}
            sx={{
              color: "#fff",
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: 0.75,
              fontWeight: 600,
              minWidth: 0,
              "&:hover": { color: "brand.sky" },
            }}
          >
            <PhoneOutlinedIcon
              sx={{ fontSize: 15, color: "brand.sky", flexShrink: 0 }}
            />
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
              display: { xs: "none", sm: "inline-flex" },
              alignItems: "center",
              gap: 0.5,
              fontWeight: 600,
              whiteSpace: "nowrap",
              "&:hover": { color: "#fff" },
            }}
          >
            Espace équipe
            <OpenInNewRoundedIcon sx={{ fontSize: 13 }} />
          </Box>
        </Container>
      </Box>

      {/* MAIN NAVBAR */}
      <Container maxWidth="lg">
        <Toolbar
          disableGutters
          sx={{
            minHeight: { xs: 64, md: 74 },
            gap: { xs: 1, sm: 1.5 },
          }}
        >
          {/* LOGO */}
          <Box
            component={RouterLink}
            to="/"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              textDecoration: "none",
              color: "inherit",
              minWidth: 0,
              flexShrink: 0,
            }}
          >
            <Box
              component="img"
              src="/favicon.svg"
              alt="ClinicFlow"
              sx={{
                width: { xs: 32, md: 38 },
                height: { xs: 32, md: 38 },
              }}
            />

            <Box sx={{ lineHeight: 1 }}>
              <Typography
                sx={{
                  fontFamily: "'Fraunces Variable', Georgia, serif",
                  fontSize: { xs: 19, sm: 21, md: 23 },
                  fontWeight: 700,
                  color: "text.primary",
                  lineHeight: 1.05,
                }}
              >
                ClinicFlow
              </Typography>

              <Typography
                sx={{
                  fontSize: 10,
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

          {/* DESKTOP NAVIGATION */}
          <Box
            component="nav"
            aria-label="Navigation principale"
            sx={{
              display: { xs: "none", lg: "flex" },
              alignItems: "center",
              gap: 0.5,
              mr: 1,
            }}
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
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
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

          {/* APPOINTMENT BUTTON */}
          <Tooltip title="Prendre rendez-vous" arrow>
            <Button
              component={RouterLink}
              to="/rendez-vous"
              variant="contained"
              aria-label="Prendre rendez-vous"
              startIcon={
                <CalendarMonthOutlinedIcon
                  sx={{ fontSize: { xs: 21, sm: 18 } }}
                />
              }
              sx={{
                minWidth: { xs: 44, sm: "auto" },
                width: { xs: 44, sm: "auto" },
                height: { xs: 44, sm: 40 },
                px: { xs: 0, sm: 2.5 },
                py: 1,
                borderRadius: 2.5,
                whiteSpace: "nowrap",
                "& .MuiButton-startIcon": {
                  mr: { xs: 0, sm: 1 },
                  ml: { xs: 0, sm: -0.5 },
                },
              }}
            >
              <Box
                component="span"
                sx={{ display: { xs: "none", sm: "inline" } }}
              >
                Prendre rendez-vous
              </Box>
            </Button>
          </Tooltip>

          {/* MOBILE MENU ICON ONLY */}
          <IconButton
            aria-label="Ouvrir le menu de navigation"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
            sx={{
              display: { xs: "inline-flex", lg: "none" },
              width: 44,
              height: 44,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2.5,
              color: "text.primary",
              bgcolor: "#fff",
              "&:hover": {
                bgcolor: "primary.light",
                color: "primary.main",
              },
            }}
          >
            <MenuRoundedIcon />
          </IconButton>
        </Toolbar>
      </Container>

      {/* MOBILE DRAWER */}
      <Drawer
        anchor="right"
        open={drawerOpen}
        onClose={closeDrawer}
        ModalProps={{ keepMounted: true }}
        PaperProps={{
          sx: {
            width: { xs: "min(320px, 88vw)", sm: 360 },
            maxWidth: "100%",
            height: "100%",
            boxSizing: "border-box",
            bgcolor: "#fff",
            display: "flex",
            flexDirection: "column",
            overflowX: "hidden",
            boxShadow: "-12px 0 40px rgba(15, 23, 42, 0.12)",
          },
        }}
      >
        {/* DRAWER HEADER */}
        <Box
          sx={{
            px: 2.5,
            py: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          <Box
            component={RouterLink}
            to="/"
            onClick={closeDrawer}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              textDecoration: "none",
              color: "inherit",
            }}
          >
            <Box
              component="img"
              src="/favicon.svg"
              alt=""
              sx={{ width: 34, height: 34 }}
            />

            <Box>
              <Typography
                sx={{
                  fontFamily: "'Fraunces Variable', Georgia, serif",
                  fontWeight: 700,
                  fontSize: 20,
                  lineHeight: 1.1,
                }}
              >
                ClinicFlow
              </Typography>
              <Typography
                sx={{
                  fontSize: 10,
                  color: "text.secondary",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  fontWeight: 600,
                }}
              >
                Centre Médical
              </Typography>
            </Box>
          </Box>

          <IconButton
            aria-label="Fermer le menu"
            onClick={closeDrawer}
            sx={{
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 2,
              width: 38,
              height: 38,
            }}
          >
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        </Box>

        {/* DRAWER NAVIGATION */}
        <Box sx={{ px: 2, pt: 2, flexGrow: 1 }}>
          <Typography
            sx={{
              px: 1.5,
              mb: 1,
              fontSize: 11,
              fontWeight: 700,
              color: "text.secondary",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
            }}
          >
            Navigation
          </Typography>

          <List disablePadding sx={{ display: "grid", gap: 0.5 }}>
            {NAV_ITEMS.map(({ label, to }) => {
              const active = isActive(to);

              return (
                <ListItemButton
                  key={to}
                  component={RouterLink}
                  to={to}
                  onClick={closeDrawer}
                  selected={active}
                  sx={{
                    minHeight: 48,
                    px: 1.5,
                    borderRadius: 2,
                    borderLeft: "3px solid transparent",
                    "&.Mui-selected": {
                      bgcolor: "primary.light",
                      color: "primary.main",
                      borderLeftColor: "primary.main",
                    },
                    "&.Mui-selected:hover": {
                      bgcolor: "primary.light",
                    },
                    "&:hover": {
                      bgcolor: "action.hover",
                    },
                  }}
                >
                  <ListItemText
                    primary={label}
                    primaryTypographyProps={{
                      fontWeight: active ? 700 : 500,
                      fontSize: 14.5,
                    }}
                  />

                  {active && (
                    <ArrowForwardRoundedIcon
                      sx={{ fontSize: 17, color: "primary.main" }}
                    />
                  )}
                </ListItemButton>
              );
            })}
          </List>
        </Box>

        {/* DRAWER FOOTER ACTIONS */}
        <Box
          sx={{
            p: 2.5,
            borderTop: "1px solid",
            borderColor: "divider",
            bgcolor: "#FAFBFC",
          }}
        >
          <Button
            component={RouterLink}
            to="/rendez-vous"
            variant="contained"
            size="large"
            fullWidth
            onClick={closeDrawer}
            startIcon={<CalendarMonthOutlinedIcon />}
            sx={{
              minHeight: 48,
              borderRadius: 2.5,
              fontWeight: 700,
              boxShadow: "none",
            }}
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
            sx={{
              mt: 1.25,
              minHeight: 46,
              borderRadius: 2.5,
              fontWeight: 600,
            }}
          >
            Appeler le centre
          </Button>

          <Button
            component="a"
            href={BACKOFFICE_URL}
            target="_blank"
            rel="noopener noreferrer"
            color="inherit"
            fullWidth
            endIcon={<OpenInNewRoundedIcon fontSize="small" />}
            sx={{
              mt: 1,
              justifyContent: "space-between",
              color: "text.secondary",
              fontSize: 13,
            }}
          >
            Espace équipe médicale
          </Button>

          <Typography
            sx={{
              mt: 1.5,
              textAlign: "center",
              fontSize: 11,
              color: "text.secondary",
            }}
          >
            Casablanca · Centre Médical
          </Typography>
        </Box>
      </Drawer>
    </AppBar>
  );
}
