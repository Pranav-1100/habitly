const db = require('../config/database');

class JournalModel {
  static async create(journalData) {
    const { user_id, date, mood, content } = journalData;
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT OR REPLACE INTO journal_entries (user_id, date, mood, content) VALUES (?, ?, ?, ?)',
        [user_id, date, mood, content],
        function(err) {
          if (err) reject(err);
          resolve({ id: this.lastID, ...journalData });
        }
      );
    });
  }

  static async findByDate(user_id, date) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM journal_entries WHERE user_id = ? AND date = ?',
        [user_id, date],
        (err, entry) => {
          if (err) reject(err);
          resolve(entry);
        }
      );
    });
  }

  static async findByDateRange(user_id, startDate, endDate) {
    return new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM journal_entries WHERE user_id = ? AND date BETWEEN ? AND ? ORDER BY date DESC',
        [user_id, startDate, endDate],
        (err, entries) => {
          if (err) reject(err);
          resolve(entries || []);
        }
      );
    });
  }

  static async findRecent(user_id, limit = 10) {
    return new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM journal_entries WHERE user_id = ? ORDER BY date DESC LIMIT ?',
        [user_id, limit],
        (err, entries) => {
          if (err) reject(err);
          resolve(entries || []);
        }
      );
    });
  }

  static async update(user_id, date, journalData) {
    const { mood, content } = journalData;
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE journal_entries SET mood = ?, content = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND date = ?',
        [mood, content, user_id, date],
        function(err) {
          if (err) reject(err);
          resolve({ changes: this.changes });
        }
      );
    });
  }

  static async delete(user_id, date) {
    return new Promise((resolve, reject) => {
      db.run(
        'DELETE FROM journal_entries WHERE user_id = ? AND date = ?',
        [user_id, date],
        function(err) {
          if (err) reject(err);
          resolve({ changes: this.changes });
        }
      );
    });
  }

  static async getMoodStats(user_id, days = 30) {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT mood, COUNT(*) as count
         FROM journal_entries
         WHERE user_id = ?
         AND date >= date('now', '-' || ? || ' days')
         GROUP BY mood`,
        [user_id, days],
        (err, stats) => {
          if (err) reject(err);
          resolve(stats || []);
        }
      );
    });
  }
}

module.exports = JournalModel;
