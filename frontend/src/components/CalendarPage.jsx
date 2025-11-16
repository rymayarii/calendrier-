import React, { useState, useEffect } from "react";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import "moment/locale/fr";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  MenuItem,
  IconButton,
  Typography,
  Box
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import AddIcon from "@mui/icons-material/Add";
import { getEvents, createEvent, updateEvent, deleteEvent, sendEmail } from "../api";

moment.locale("fr");
const localizer = momentLocalizer(moment);

// TYPES D'ÉVÉNEMENTS
const EVENT_TYPES = [
  { key: "conférence", colorClass: "event-type-conference" },
  { key: "fermeture", colorClass: "event-type-closure" },
  { key: "événement", colorClass: "event-type-event" },
  { key: "réunion", colorClass: "event-type-meeting" },
  { key: "tâche", colorClass: "event-type-task" }
];

function CalendarPage() {
  // ========================
  // STATES
  // ========================
  const [events, setEvents] = useState([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null); // null = create, object = edit
  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "réunion",
    email: "",
    start: "",
    end: ""
  });

  // ========================
  // LOAD EVENTS
  // ========================
  const load = async () => {
    try {
      const data = await getEvents();
      const mapped = data.map(d => ({
        id: d.id,
        title: d.title,
        description: d.description,
        type: d.type || "événement",
        start: new Date(d.start),
        end: new Date(d.end),
        raw: d
      }));
      setEvents(mapped);
    } catch (e) {
      console.error("Erreur load events", e);
    }
  };

  useEffect(() => { load(); }, []);

  // ========================
  // HANDLERS MODAL
  // ========================
  const handleSelectSlot = slotInfo => {
    setEditing(null);
    setForm({
      title: "",
      description: "",
      type: "réunion",
      email: "",
      start: moment(slotInfo.start).format("YYYY-MM-DDTHH:mm"),
      end: moment(slotInfo.end || slotInfo.start).format("YYYY-MM-DDTHH:mm")
    });
    setOpen(true);
  };

  const handleSelectEvent = ev => {
    setEditing(ev);
    setForm({
      title: ev.title || "",
      description: ev.description || "",
      type: ev.type || "réunion",
      email: ev.raw?.email || "",
      start: moment(ev.start).format("YYYY-MM-DDTHH:mm"),
      end: moment(ev.end).format("YYYY-MM-DDTHH:mm")
    });
    setOpen(true);
  };

  const handleDeleteFromModal = async () => {
    if (!editing?.id) return;
    if (!window.confirm("Confirmer la suppression ?")) return;
    try {
      await deleteEvent(editing.id);
      setOpen(false);
      setEditing(null);
      await load();
    } catch (e) {
      console.error(e);
      alert("Impossible de supprimer.");
    }
  };

  const handleSave = async () => {
    if (!form.title || !form.start || !form.end) {
      alert("Remplis le titre et les dates.");
      return;
    }

    const payload = {
      title: form.title,
      description: form.description,
      type: form.type,
      start: new Date(form.start).toISOString(),
      end: new Date(form.end).toISOString(),
      email: form.email || ""
    };

    try {
      if (editing?.id) {
        await updateEvent(editing.id, payload);
      } else {
        await createEvent(payload);
        if (form.email) {
          try { await sendEmail({ to: form.email, title: form.title, start: payload.start }); }
          catch(e){ console.warn("Email send failed", e); }
        }
      }
      setOpen(false);
      setEditing(null);
      await load();
    } catch (e) {
      console.error("Erreur save", e);
      alert("Erreur lors de l'enregistrement.");
    }
  };

  // ========================
  // EVENT STYLE
  // ========================
  const eventStyleGetter = (event) => {
    const found = EVENT_TYPES.find(t => t.key === event.type);
    const className = found ? found.colorClass : "event-type-event";
    return { className, style: {} };
  };

  // ========================
  // DOUBLE CLICK DELETE
  // ========================
  const handleDoubleClickEvent = async ev => {
    if (!window.confirm(`Supprimer l'événement "${ev.title}" ?`)) return;
    try { await deleteEvent(ev.id); await load(); }
    catch(e){ alert("Impossible de supprimer l'événement."); }
  };

  // ========================
  // UI
  // ========================
  return (
    <div style={{ display: "flex", gap: 12 }}>
      {/* ===================== LISTE DES ÉVÉNEMENTS ===================== */}
      <div style={{ width: 300 }}>
        <Box sx={{ mb: 2, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Typography variant="h6">Événements</Typography>
          <IconButton color="primary" onClick={() => {
            setEditing(null);
            setForm({
              title: "", description: "", type: "réunion",
              email: "",
              start: moment().format("YYYY-MM-DDTHH:mm"),
              end: moment().add(1,'hour').format("YYYY-MM-DDTHH:mm")
            });
            setOpen(true);
          }}>
            <AddIcon />
          </IconButton>
        </Box>

        <div style={{ maxHeight: "75vh", overflowY: "auto" }}>
          {events.length === 0 && <Typography>Aucun événement</Typography>}
          {events.map(ev => (
            <Box key={ev.id} sx={{ mb: 1, p: 1, borderRadius: 1, border: "1px solid #e6eefc", background: "#fff" }}>
              <Typography variant="subtitle1">{ev.title}</Typography>
              <Typography variant="caption">
                {moment(ev.start).format("DD MMM YYYY HH:mm")} → {moment(ev.end).format("HH:mm")}
              </Typography>
              <Box sx={{ mt: 1, display: "flex", gap: 1 }}>
                <Button size="small" variant="outlined" onClick={() => handleSelectEvent(ev)} startIcon={<EditIcon />}>Modifier</Button>
                <Button size="small" variant="outlined" color="error" onClick={async ()=> {
                  if (!window.confirm("Supprimer cet événement ?")) return;
                  try { await deleteEvent(ev.id); await load(); } catch (e) { alert("Erreur suppression"); }
                }} startIcon={<DeleteIcon />}>Supprimer</Button>
              </Box>
            </Box>
          ))}
        </div>
      </div>

      {/* ===================== CALENDRIER ===================== */}
      <div style={{ flex: 1 }}>
        <Calendar
          selectable
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: "80vh" }}
          onSelectSlot={handleSelectSlot}
          onSelectEvent={handleSelectEvent}
          onDoubleClickEvent={handleDoubleClickEvent}
          eventPropGetter={eventStyleGetter}
          views={["month","week","day","agenda"]}
        />
      </div>

      {/* ===================== DETAILS ===================== */}
      <div style={{ width: 320 }}>
        <Typography variant="h6">Détails</Typography>
        <Typography variant="body2">
          Sélectionne un événement pour voir les détails (ou clique Modifier dans la liste).
        </Typography>
      </div>

      {/* ===================== MODAL ===================== */}
      <Dialog open={open} onClose={() => { setOpen(false); setEditing(null); }}>
        <DialogTitle>{editing ? "Modifier l'événement" : "Ajouter un événement"}</DialogTitle>
        <DialogContent sx={{ minWidth: 420 }}>
          <TextField fullWidth margin="dense" label="Titre" value={form.title} onChange={e=> setForm({...form, title: e.target.value})} />
          <TextField fullWidth margin="dense" label="Description" value={form.description} onChange={e=> setForm({...form, description: e.target.value})} />
          <TextField select fullWidth margin="dense" label="Type" value={form.type} onChange={e=> setForm({...form, type: e.target.value})}>
            {EVENT_TYPES.map(t => <MenuItem key={t.key} value={t.key}>{t.key}</MenuItem>)}
          </TextField>
          <TextField fullWidth margin="dense" label="Email (notification)" value={form.email} onChange={e=> setForm({...form, email: e.target.value})} />
          <TextField fullWidth margin="dense" label="Début" type="datetime-local" InputLabelProps={{ shrink:true }} value={form.start} onChange={e=> setForm({...form, start: e.target.value})} />
          <TextField fullWidth margin="dense" label="Fin" type="datetime-local" InputLabelProps={{ shrink:true }} value={form.end} onChange={e=> setForm({...form, end: e.target.value})} />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2 }}>
          {editing && <Button color="error" startIcon={<DeleteIcon />} onClick={handleDeleteFromModal}>Supprimer</Button>}
          <Button onClick={() => { setOpen(false); setEditing(null); }}>Annuler</Button>
          <Button variant="contained" onClick={handleSave}>Enregistrer</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default CalendarPage;
