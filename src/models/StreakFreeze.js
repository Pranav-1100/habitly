const db = require('../config/database');

class StreakFreezeModel {
  static async create(freezeData) {
    const { user_id, habit_id, freeze_date, reason } = freezeData;
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO streak_freezes (user_id, habit_id, freeze_date, reason) VALUES (?, ?, ?, ?)',
        [user_id, habit_id, freeze_date, reason],
        function(err) {
          if (err) reject(err);
          resolve({ id: this.lastID, ...freezeData });
        }
      );
    });
  }

  static async findByHabit(habit_id, user_id) {
    return new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM streak_freezes WHERE habit_id = ? AND user_id = ? ORDER BY freeze_date DESC',
        [habit_id, user_id],
        (err, freezes) => {
          if (err) reject(err);
          resolve(freezes || []);
        }
      );
    });
  }

  static async findByDate(habit_id, freeze_date) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM streak_freezes WHERE habit_id = ? AND freeze_date = ?',
        [habit_id, freeze_date],
        (err, freeze) => {
          if (err) reject(err);
          resolve(freeze);
        }
      );
    });
  }

  static async countAvailable(user_id) {
    // Users get 2 freeze days per week
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT COUNT(*) as used_freezes
         FROM streak_freezes
         WHERE user_id = ?
         AND freeze_date >= date('now', '-7 days')`,
        [user_id],
        (err, result) => {
          if (err) reject(err);
          const maxFreezesPerWeek = 2;
          const usedFreezes = result?.used_freezes || 0;
          resolve({
            available: Math.max(0, maxFreezesPerWeek - usedFreezes),
            used: usedFreezes,
            max: maxFreezesPerWeek
          });
        }
      );
    });
  }

  static async delete(id, user_id) {
    return new Promise((resolve, reject) => {
      db.run(
        'DELETE FROM streak_freezes WHERE id = ? AND user_id = ?',
        [id, user_id],
        function(err) {
          if (err) reject(err);
          resolve({ changes: this.changes });
        }
      );
    });
  }

  static async isDateFrozen(habit_id, date) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT COUNT(*) as count FROM streak_freezes WHERE habit_id = ? AND freeze_date = ?',
        [habit_id, date],
        (err, result) => {
          if (err) reject(err);
          resolve(result.count > 0);
        }
      );
    });
  }
}

module.exports = StreakFreezeModel;
