import React, { useState, useEffect } from "react";
import { Calendar, momentLocalizer } from "react-big-calendar";
import moment from "moment";
import "moment/locale/fr";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "./App.css";

import { Modal, Box, TextField, Button, MenuItem, Typography } from "@mui/material";
import axios from "axios";

moment.locale("fr");
const localizer = momentLocalizer(moment);

// Couleurs par type
const eventTypes = {
  Réunion: "#0d6efd",
  Conférence: "#198754",
  Événement: "#ffc107",
  Fermeture: "#dc3545",
};

function App() {
  const [date, setDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [open, setOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [formEvent, setFormEvent] = useState({
    title: "",
    start: "",
    end: "",
    type: "Réunion",
    description: "",
    organizer: "",
    location: "",
    email: "",
  });

  const API_URL = "http://localhost:5000/api/events";

  // Charger les événements depuis le backend
  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await axios.get(API_URL);
      const mapped = res.data.map(ev => ({
        ...ev,
        start: new Date(ev.start),
        end: new Date(ev.end),
      }));
      setEvents(mapped);
    } catch (err) {
      console.error(err);
    }
  };

  // Ajouter / Modifier événement
  const handleSave = async () => {
    if (!formEvent.title || !formEvent.start || !formEvent.end) {
      alert("Veuillez remplir titre et dates !");
      return;
    }

    try {
      if (selectedEvent) {
        await axios.put(`${API_URL}/${selectedEvent.id}`, formEvent);
      } else {
        await axios.post(API_URL, formEvent);
      }
      setOpen(false);
      setSelectedEvent(null);
      setFormEvent({
        title: "",
        start: "",
        end: "",
        type: "Réunion",
        description: "",
        organizer: "",
        location: "",
        email: "",
      });
      fetchEvents();
    } catch (err) {
      console.error(err);
    }
  };

  // Supprimer événement
  const handleDelete = async () => {
    if (!selectedEvent) return;
    try {
      await axios.delete(`${API_URL}/${selectedEvent.id}`);
      setOpen(false);
      setSelectedEvent(null);
      fetchEvents();
    } catch (err) {
      console.error(err);
    }
  };

  // Sélection d'un événement
  const handleSelectEvent = (event) => {
    setSelectedEvent(event);
    setFormEvent({
      title: event.title,
      start: moment(event.start).format("YYYY-MM-DDTHH:mm"),
      end: moment(event.end).format("YYYY-MM-DDTHH:mm"),
      type: event.type,
      description: event.description || "",
      organizer: event.organizer || "",
      location: event.location || "",
      email: event.email || "",
    });
    setOpen(true);
  };

  // Style selon type
  const eventStyleGetter = (event) => {
    const backgroundColor = eventTypes[event.type] || "#0d6efd";
    return {
      style: {
        backgroundColor,
        color: event.type === "Événement" ? "#000" : "#fff",
        borderRadius: "4px",
        padding: "2px 5px",
      },
    };
  };

  return (
    <div className="app-container">
      <Typography variant="h3" className="app-title">
        Agenda
      </Typography>

      <Button
        variant="contained"
        color="primary"
        style={{ margin: "10px" }}
        onClick={() => {
          setSelectedEvent(null);
          setFormEvent({
            title: "",
            start: "",
            end: "",
            type: "Réunion",
            description: "",
            organizer: "",
            location: "",
            email: "",
          });
          setOpen(true);
        }}
      >
        Ajouter un événement
      </Button>

      <Calendar
        localizer={localizer}
        date={date}
        events={events}
        onNavigate={(newDate) => setDate(newDate)}
        startAccessor="start"
        endAccessor="end"
        views={["month"]}
        toolbar={true}
        style={{ height: 600, margin: "20px" }}
        onSelectEvent={handleSelectEvent}
        eventPropGetter={eventStyleGetter}
      />

      <Modal open={open} onClose={() => setOpen(false)}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 450,
            bgcolor: "background.paper",
            borderRadius: 2,
            boxShadow: 24,
            p: 4,
          }}
        >
          <Typography variant="h6" mb={2}>
            {selectedEvent ? "Modifier Événement" : "Ajouter Événement"}
          </Typography>

          <TextField
            label="Titre"
            fullWidth
            margin="normal"
            value={formEvent.title}
            onChange={(e) => setFormEvent({ ...formEvent, title: e.target.value })}
          />
          <TextField
            label="Date début"
            type="datetime-local"
            fullWidth
            margin="normal"
            value={formEvent.start}
            onChange={(e) => setFormEvent({ ...formEvent, start: e.target.value })}
          />
          <TextField
            label="Date fin"
            type="datetime-local"
            fullWidth
            margin="normal"
            value={formEvent.end}
            onChange={(e) => setFormEvent({ ...formEvent, end: e.target.value })}
          />
          <TextField
            select
            label="Type"
            fullWidth
            margin="normal"
            value={formEvent.type}
            onChange={(e) => setFormEvent({ ...formEvent, type: e.target.value })}
          >
            {Object.keys(eventTypes).map((type) => (
              <MenuItem key={type} value={type}>
                {type}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Description"
            fullWidth
            multiline
            rows={3}
            margin="normal"
            value={formEvent.description}
            onChange={(e) => setFormEvent({ ...formEvent, description: e.target.value })}
          />
          <TextField
            label="Organisateur"
            fullWidth
            margin="normal"
            value={formEvent.organizer}
            onChange={(e) => setFormEvent({ ...formEvent, organizer: e.target.value })}
          />
          <TextField
            label="Lieu"
            fullWidth
            margin="normal"
            value={formEvent.location}
            onChange={(e) => setFormEvent({ ...formEvent, location: e.target.value })}
          />
          <TextField
            label="Email (notification)"
            fullWidth
            margin="normal"
            value={formEvent.email}
            onChange={(e) => setFormEvent({ ...formEvent, email: e.target.value })}
          />

          <Box sx={{ display: "flex", justifyContent: "space-between", mt: 2 }}>
            {selectedEvent && (
              <Button variant="contained" color="error" onClick={handleDelete}>
                Supprimer
              </Button>
            )}
            <Button variant="contained" color="primary" onClick={handleSave}>
              Enregistrer
            </Button>
          </Box>
        </Box>
      </Modal>
    </div>
  );
}

export default App;
