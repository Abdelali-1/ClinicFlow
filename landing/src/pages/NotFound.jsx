
import { Link } from "react-router-dom";

import {
  Box,
  Button,
  Paper,
  Typography,
} from "@mui/material";

export default function NotFound() {
  return (
    <Box
      component="section"
      sx={{
        minHeight: "70vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 2,
        py: 6,
      }}
    >
      <Paper
        elevation={2}
        sx={{
          maxWidth: 500,
          width: "100%",
          textAlign: "center",
          p: { xs: 3, sm: 5 },
          borderRadius: 4,
        }}
      >
        <Typography
          variant="h4"
          fontWeight={700}
          gutterBottom
        >
          Page introuvable
        </Typography>

        <Typography
          color="text.secondary"
          sx={{ mb: 4 }}
        >
          Cette page n’existe pas.
        </Typography>

        <Button
          component={Link}
          to="/"
          variant="contained"
          size="large"
          sx={{
            px: 4,
            py: 1.3,
            borderRadius: 2,
            fontWeight: 600,
          }}
        >
          Retour à l’accueil
        </Button>
      </Paper>
    </Box>
  );
}
