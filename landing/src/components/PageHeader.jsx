import { Link as RouterLink } from "react-router-dom";
import { motion } from "framer-motion";
import { Box, Breadcrumbs, Container, Link, Typography } from "@mui/material";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";

export default function PageHeader({
  eyebrow,
  title,
  description,
  breadcrumbLabel,
  action,
}) {
  return (
    <Box
      sx={{
        position: "relative",
        overflow: "hidden",
        bgcolor: "#0A2540",
        color: "#FFFFFF",
        pt: { xs: 5, md: 7 },
        pb: { xs: 6, md: 8 },
        borderBottom: "1px solid rgba(255,255,255,0.08)",
      }}
    >
      {/* Subtle architectural radial accents */}
      <Box
        aria-hidden
        sx={{
          position: "absolute",
          top: -120,
          right: -80,
          width: 420,
          height: 420,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(11,99,206,0.28) 0%, rgba(11,99,206,0) 70%)",
          pointerEvents: "none",
        }}
      />
      <Box
        aria-hidden
        sx={{
          position: "absolute",
          bottom: -140,
          left: "10%",
          width: 340,
          height: 340,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(13,124,107,0.22) 0%, rgba(13,124,107,0) 70%)",
          pointerEvents: "none",
        }}
      />

      <Container maxWidth="lg" sx={{ position: "relative" }}>
        {breadcrumbLabel && (
          <Breadcrumbs
            separator={<NavigateNextIcon fontSize="small" sx={{ color: "rgba(255,255,255,0.45)" }} />}
            aria-label="Fil d'Ariane"
            sx={{ mb: 2.5 }}
          >
            <Link
              component={RouterLink}
              to="/"
              underline="hover"
              sx={{ color: "rgba(255,255,255,0.72)", fontSize: 13, fontWeight: 500 }}
            >
              Accueil
            </Link>
            <Typography sx={{ color: "#FFFFFF", fontSize: 13, fontWeight: 600 }}>
              {breadcrumbLabel}
            </Typography>
          </Breadcrumbs>
        )}

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", md: "row" },
              alignItems: { xs: "flex-start", md: "flex-end" },
              justifyContent: "space-between",
              gap: 3,
            }}
          >
            <Box sx={{ maxWidth: 700 }}>
              {eyebrow && (
                <Typography
                  variant="overline"
                  sx={{
                    color: "#7CC4FA",
                    display: "block",
                    mb: 1,
                    letterSpacing: "0.14em",
                  }}
                >
                  {eyebrow}
                </Typography>
              )}
              <Typography
                variant="h1"
                sx={{
                  fontSize: { xs: 34, sm: 44, md: 52 },
                  color: "#FFFFFF",
                  mb: description ? 2 : 0,
                }}
              >
                {title}
              </Typography>
              {description && (
                <Typography
                  sx={{
                    fontSize: { xs: 16, md: 18 },
                    color: "rgba(255,255,255,0.8)",
                    lineHeight: 1.65,
                  }}
                >
                  {description}
                </Typography>
              )}
            </Box>

            {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
          </Box>
        </motion.div>
      </Container>
    </Box>
  );
}
