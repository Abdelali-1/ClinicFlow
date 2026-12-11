import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

import {
  AppBar,
  Box,
  Button,
  Container,
  Toolbar,
  Typography,
  IconButton,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Tooltip,
} from "@mui/material";

import MenuRoundedIcon from "@mui/icons-material/MenuRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import MedicalServicesOutlinedIcon from "@mui/icons-material/MedicalServicesOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";

const BACKOFFICE =
  import.meta.env.VITE_BACKOFFICE_URL ||
  "https://clinicflow-admin-1tb.pages.dev/login";

export default function Navbar() {
  const [anchorEl, setAnchorEl] = useState(null);
  const menuOpen = Boolean(anchorEl);

  const closeMenu = () => setAnchorEl(null);

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "rgba(250,249,245,.94)",
        backdropFilter: "blur(14px)",
        color: "#24483D",
        borderBottom: "1px solid #E6E9E2",
      }}
    >
      <Container maxWidth="lg">
        <Toolbar
          disableGutters
          sx={{
            minHeight: { xs: 64, md: 76 },
            gap: { xs: 0.5, sm: 1.5 },
          }}
        >
          {/* Logo */}
          <Box
            component={Link}
            to="/"
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              textDecoration: "none",
              minWidth: 0,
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

            <Typography
              sx={{
                fontFamily: "'Fraunces Variable', serif",
                fontSize: { xs: 21, md: 25 },
                fontWeight: 700,
                color: "#24483D",
              }}
            >
              ClinicFlow
            </Typography>
          </Box>

          <Box sx={{ flexGrow: 1 }} />

          {/* Desktop navigation */}
          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              alignItems: "center",
              gap: 1,
            }}
          >
            <Button component={NavLink} to="/" end color="inherit">
              Accueil
            </Button>

            <Button component="a" href="/#services" color="inherit">
              Services
            </Button>

            <Button
              component="a"
              href={BACKOFFICE}
              target="_blank"
              rel="noopener noreferrer"
              color="inherit"
            >
              Espace équipe
            </Button>
          </Box>

          {/* Appointment button */}
          <Tooltip title="Prendre rendez-vous">
            <Button
              component={Link}
              to="/rendez-vous"
              variant="contained"
              startIcon={<CalendarMonthOutlinedIcon />}
              sx={{
                ml: { xs: 0, md: 2 },
                minWidth: { xs: 42, md: "auto" },
                px: { xs: 1.2, md: 2.5 },
                py: { xs: 1, md: 1.2 },
                borderRadius: 3,
                bgcolor: "#315C4B",
                fontSize: { xs: 11, md: 14 },
                fontWeight: 600,
                whiteSpace: "nowrap",
                "& .MuiButton-startIcon": {
                  mr: { xs: 0, md: 1 },
                },
                "&:hover": {
                  bgcolor: "#24483D",
                },
              }}
            >
              <Box sx={{ display: { xs: "none", sm: "block" } }}>
                Prendre rendez-vous
              </Box>
              <Box sx={{ display: { xs: "block", sm: "none" } }}>RDV</Box>
            </Button>
          </Tooltip>

          {/* Mobile menu */}
          <IconButton
            onClick={(event) => setAnchorEl(event.currentTarget)}
            aria-label="Ouvrir le menu"
            aria-expanded={menuOpen}
            sx={{
              display: { xs: "flex", md: "none" },
              ml: 0.5,
              color: "#315C4B",
              border: "1px solid #E1E8E0",
              borderRadius: 2.5,
            }}
          >
            {menuOpen ? <CloseRoundedIcon /> : <MenuRoundedIcon />}
          </IconButton>

          <Menu
            anchorEl={anchorEl}
            open={menuOpen}
            onClose={closeMenu}
            anchorOrigin={{
              vertical: "bottom",
              horizontal: "right",
            }}
            transformOrigin={{
              vertical: "top",
              horizontal: "right",
            }}
            slotProps={{
              paper: {
                sx: {
                  mt: 1.5,
                  minWidth: 220,
                  borderRadius: 3,
                  p: 1,
                  boxShadow: "0 12px 35px rgba(30,60,45,.12)",
                  border: "1px solid #E8ECE6",
                },
              },
            }}
          >
            <MenuItem
              component={NavLink}
              to="/"
              onClick={closeMenu}
              sx={{ borderRadius: 2, py: 1.3 }}
            >
              <ListItemIcon>
                <HomeOutlinedIcon sx={{ color: "#315C4B" }} />
              </ListItemIcon>
              <ListItemText primary="Accueil" />
            </MenuItem>

            <MenuItem
              component="a"
              href="/#services"
              onClick={closeMenu}
              sx={{ borderRadius: 2, py: 1.3 }}
            >
              <ListItemIcon>
                <MedicalServicesOutlinedIcon sx={{ color: "#315C4B" }} />
              </ListItemIcon>
              <ListItemText primary="Nos services" />
            </MenuItem>

            <MenuItem
              component="a"
              href={BACKOFFICE}
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeMenu}
              sx={{ borderRadius: 2, py: 1.3 }}
            >
              <ListItemIcon>
                <GroupsOutlinedIcon sx={{ color: "#315C4B" }} />
              </ListItemIcon>
              <ListItemText primary="Espace équipe" />
            </MenuItem>
          </Menu>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
