import { useState } from "react";
import api, {errMsg} from "../api/client.js";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Alert,
  Stack,
  CircularProgress,
  IconButton,
  Snackbar
} from "@mui/material";

import CloseIcon from "@mui/icons-material/Close";

const todayStr = () => {
  const d = new Date();
  return d.toISOString().slice(0, 10);
};

// opens the calendar when the user clicks anywhere in a date field
const openPicker = (e) => {
  try {
    e.currentTarget.showPicker?.();
  } catch {
    /* browser without showPicker: the native icon still works */
  }
};

// remember that the user is typing with the keyboard
const markTyping = (e) => { e.currentTarget.dataset.typing = "1"; };
const clearTyping = (e) => { delete e.currentTarget.dataset.typing; };

// closes the calendar only when a full, real date was picked from the calendar
const closePickerWhenDone = (e) => {
  const el = e.target;
  const typed = el.dataset.typing === "1";
  delete el.dataset.typing;
  if (typed) return; // keyboard typing: never close

  const v = el.value; // empty until year, month AND day are all set
  const d = new Date(`${v}T00:00:00Z`);
  const complete =
    /^\d{4}-\d{2}-\d{2}$/.test(v) &&
    !Number.isNaN(d.getTime()) &&
    d.toISOString().slice(0, 10) === v &&
    Number(v.slice(0, 4)) >= 1900;

  if (complete) setTimeout(() => el.blur(), 0); // after React applies the value
};


export default function PatientForm({patient, onClose, onSaved}){
    const  [form, setForm] = useState({
        fullName: patient?.fullName || '',
        cin: patient?.cin || '',
        email: patient?.email || '',
        phone: patient?.phone || '',
        birthDate: patient?.birthDate || '',
        address: patient?.address || '',
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [snackbar, setSnackbar] = useState({
        open: false,
        message: "",
        severity: "success"
    });
    const showSnackbar = (message, severity = "success") => {
        setSnackbar({
            open: true,
            message,
            severity
        });
    };
    const set = (k) => (e) =>{ 
        setForm((prev) => ({
                ...prev,
                [k] : e.target.value
            }));
        }

    const submit = async (e)=> {
        e.preventDefault()
        setLoading(true);
        const payload = {...form, email: form.email || '', address: form.address || ''};
        try{
            if (patient?.id) {
                await api.put(`/patients/${patient.id}`, payload);
            } 
            else {
                await api.post("/patients", payload);
            }

            onSaved(
                patient?.id
                    ? "Patient modifié avec succès."
                    : "Patient ajouté avec succès."
            );
        }
        catch(err){
            showSnackbar(errMsg(err),"error")
        }
        finally{
            setLoading(false);
        }
    }

    return(
        <Dialog
            open={true}
            onClose={(_, reason) => {
                if (reason !== "backdropClick") {
                onClose();
                }
            }}
            fullWidth
            PaperProps={{
                sx: {
                    maxHeight: "90vh",
                    display: "flex",
                    overflow: "hidden",
                }
            }}
            maxWidth="sm">
                <form onSubmit={submit}  style={{
                        display: "flex",
                        flexDirection: "column",
                        minHeight: 0,
                        overflow: "hidden",
                    }}>
                    <DialogTitle sx={{ flexShrink: 0 }}>
                       <Stack 
                            direction="row"
                            sx={{alignItems: "center", justifyContent:"space-between"}}
                            >
                                {patient?.id ? "Modifier le patient" : "Ajouter patient"}
                                <IconButton onClick={onClose} aria-label="Fermer">
                                    <CloseIcon />
                                </IconButton>
                       </Stack>
                    </DialogTitle>
                    
                    <DialogContent>
                        <Stack spacing={2} sx={{mt:1}}>
                            <TextField 
                                label="CIN"
                                value={form.cin}
                                onChange={set("cin")}
                                required
                                fullWidth
                                />
                            <TextField 
                                label="Nom complet"
                                value={form.fullName}
                                onChange={set("fullName")}
                                required
                                fullWidth
                                />
                            <TextField 
                                label="Télephone"
                                value={form.phone}
                                onChange={set("phone")}
                                required
                                fullWidth
                                />
                            <TextField
                                label="Email (optionnel)"
                                type="email"
                                value={form.email}
                                onChange={set("email")}
                                fullWidth
                            />
                            <TextField
                                label="Date de naissance"
                                type="date"
                                value={form.birthDate}
                                onChange={(e) => {
                                    set("birthDate")(e);
                                    closePickerWhenDone(e);
                                }}
                                autoComplete="bday"
                                required
                                fullWidth
                                slotProps={{
                                    inputLabel: { shrink: true },
                                    htmlInput: {
                                    max: todayStr(),
                                    onClick: (e) => { clearTyping(e); openPicker(e); },
                                    onFocus: clearTyping,
                                    onKeyDown: markTyping,
                                    },
                                }}
                            />
                            <TextField 
                                label="Address"
                                value={form.address}
                                onChange={set("address")}
                                rows={2}
                                multiline
                                fullWidth
                                />
                        </Stack>
                    </DialogContent>

                    <DialogActions x={{ p: 3, flexShrink: 0 }}>
                        <Button
                            onClick={onClose}
                            color="inherit"
                            disabled={loading}>
                            Annuler
                        </Button>
                        <Button
                            type="submit"
                            variant="contained"
                            color="primary"
                            disabled={loading}>
                            { 
                                loading ? (<CircularProgress size={22} color="inherit" />
                                ) : ("Enregistrer")
                            }
                        </Button>
                    </DialogActions>
                </form>
                <Snackbar
                    open={snackbar.open}
                    autoHideDuration={4000}
                    onClose={() =>
                        setSnackbar((prev) => ({ ...prev, open: false }))
                    }
                    anchorOrigin={{
                        vertical: "bottom",
                        horizontal: "right"
                    }}
                >
                    <Alert
                        severity={snackbar.severity}
                        variant="filled"
                        onClose={() =>
                            setSnackbar((prev) => ({ ...prev, open: false }))
                        }
                        sx={{ width: "100%" }}
                    >
                        {snackbar.message}
                    </Alert>
                </Snackbar>
        </Dialog>
    )
}