import db from "../config/db.js";

class Event {
  static getAll() {
    return new Promise((resolve, reject) => {
      db.query("SELECT * FROM events", (err, results) => {
        if (err) reject(err);
        resolve(results);
      });
    });
  }

  static create(event) {
    return new Promise((resolve, reject) => {
      db.query("INSERT INTO events SET ?", event, (err, result) => {
        if (err) reject(err);
        resolve(result);
      });
    });
  }

  static update(id, event) {
    return new Promise((resolve, reject) => {
      db.query("UPDATE events SET ? WHERE id = ?", [event, id], (err) => {
        if (err) reject(err);
        resolve();
      });
    });
  }

  static delete(id) {
    return new Promise((resolve, reject) => {
      db.query("DELETE FROM events WHERE id = ?", id, (err) => {
        if (err) reject(err);
        resolve();
      });
    });
  }
}

export default Event;
