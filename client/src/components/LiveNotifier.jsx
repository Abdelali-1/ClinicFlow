import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, Button, Snackbar } from "@mui/material";
import { useRealtimeEvent } from "../realtime/RealtimeContext.jsx";

export default function LiveNotifier() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  useRealtimeEvent("appointment:created", (p) => {
    if (p?.source === "online") setOpen(true);
  });

  return (
    <Snackbar
      open={open}
      autoHideDuration={8000}
      onClose={(_, reason) => reason !== "clickaway" && setOpen(false)}
      anchorOrigin={{ vertical: "top", horizontal: "right" }}
      sx={{ mt: 8 }}
    >
      <Alert
        severity="info"
        variant="filled"
        action={
          <Button
            color="inherit"
            size="small"
            onClick={() => { setOpen(false); navigate("/appointments"); }}
          >
            Voir
          </Button>
        }
      >
        Nouvelle demande de rendez-vous en ligne
      </Alert>
    </Snackbar>
  );
}