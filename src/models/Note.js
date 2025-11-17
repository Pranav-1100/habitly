const db = require('../config/database');

class NoteModel {
  static async create(noteData) {
    const { user_id, entity_type, entity_id, content } = noteData;
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO notes (user_id, entity_type, entity_id, content) VALUES (?, ?, ?, ?)',
        [user_id, entity_type, entity_id, content],
        function(err) {
          if (err) reject(err);
          resolve({ id: this.lastID, ...noteData });
        }
      );
    });
  }

  static async findByEntity(entity_type, entity_id, user_id) {
    return new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM notes WHERE entity_type = ? AND entity_id = ? AND user_id = ? ORDER BY created_at DESC',
        [entity_type, entity_id, user_id],
        (err, notes) => {
          if (err) reject(err);
          resolve(notes || []);
        }
      );
    });
  }

  static async findById(id, user_id) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM notes WHERE id = ? AND user_id = ?',
        [id, user_id],
        (err, note) => {
          if (err) reject(err);
          resolve(note);
        }
      );
    });
  }

  static async update(id, user_id, content) {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE notes SET content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?',
        [content, id, user_id],
        function(err) {
          if (err) reject(err);
          resolve({ changes: this.changes });
        }
      );
    });
  }

  static async delete(id, user_id) {
    return new Promise((resolve, reject) => {
      db.run(
        'DELETE FROM notes WHERE id = ? AND user_id = ?',
        [id, user_id],
        function(err) {
          if (err) reject(err);
          resolve({ changes: this.changes });
        }
      );
    });
  }
}

module.exports = NoteModel;
