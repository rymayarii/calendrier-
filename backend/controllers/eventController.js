import Event from "../models/Event.js";
import { transporter } from "../config/mail.js";

export const getEvents = async (req, res) => {
  try {
    const events = await Event.getAll();
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const createEvent = async (req, res) => {
  try {
    const event = req.body;
    const result = await Event.create(event);

    // envoyer email si l’email est fourni
    if (event.email) {
      await transporter.sendMail({
        from: process.env.MAIL_USER,
        to: event.email,
        subject: "Nouvel événement ajouté",
        text: `Votre événement "${event.title}" a été ajouté.`,
      });
    }

    res.json({ message: "Événement ajouté avec succès", id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const updateEvent = async (req, res) => {
  try {
    await Event.update(req.params.id, req.body);
    res.json({ message: "Événement modifié" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const deleteEvent = async (req, res) => {
  try {
    await Event.delete(req.params.id);
    res.json({ message: "Événement supprimé" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
