const db = require('../config/database');

class TimeLogModel {
  static async start(timeLogData) {
    const { user_id, entity_type, entity_id, start_time, notes } = timeLogData;
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO time_logs (user_id, entity_type, entity_id, start_time, notes) VALUES (?, ?, ?, ?, ?)',
        [user_id, entity_type, entity_id, start_time, notes],
        function(err) {
          if (err) reject(err);
          resolve({ id: this.lastID, ...timeLogData });
        }
      );
    });
  }

  static async stop(id, user_id, end_time) {
    return new Promise((resolve, reject) => {
      // First get the start time
      db.get(
        'SELECT start_time FROM time_logs WHERE id = ? AND user_id = ?',
        [id, user_id],
        (err, log) => {
          if (err) {
            reject(err);
            return;
          }
          if (!log) {
            reject(new Error('Time log not found'));
            return;
          }

          const start = new Date(log.start_time);
          const end = new Date(end_time);
          const duration_seconds = Math.floor((end - start) / 1000);

          db.run(
            'UPDATE time_logs SET end_time = ?, duration_seconds = ? WHERE id = ? AND user_id = ?',
            [end_time, duration_seconds, id, user_id],
            function(err) {
              if (err) reject(err);
              resolve({ changes: this.changes, duration_seconds });
            }
          );
        }
      );
    });
  }

  static async findByEntity(entity_type, entity_id, user_id) {
    return new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM time_logs WHERE entity_type = ? AND entity_id = ? AND user_id = ? ORDER BY start_time DESC',
        [entity_type, entity_id, user_id],
        (err, logs) => {
          if (err) reject(err);
          resolve(logs || []);
        }
      );
    });
  }

  static async findActive(user_id) {
    return new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM time_logs WHERE user_id = ? AND end_time IS NULL ORDER BY start_time DESC',
        [user_id],
        (err, logs) => {
          if (err) reject(err);
          resolve(logs || []);
        }
      );
    });
  }

  static async getTotalTime(entity_type, entity_id, user_id) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT SUM(duration_seconds) as total_seconds FROM time_logs WHERE entity_type = ? AND entity_id = ? AND user_id = ? AND duration_seconds IS NOT NULL',
        [entity_type, entity_id, user_id],
        (err, result) => {
          if (err) reject(err);
          resolve({
            total_seconds: result?.total_seconds || 0,
            total_minutes: Math.floor((result?.total_seconds || 0) / 60),
            total_hours: Math.floor((result?.total_seconds || 0) / 3600)
          });
        }
      );
    });
  }

  static async delete(id, user_id) {
    return new Promise((resolve, reject) => {
      db.run(
        'DELETE FROM time_logs WHERE id = ? AND user_id = ?',
        [id, user_id],
        function(err) {
          if (err) reject(err);
          resolve({ changes: this.changes });
        }
      );
    });
  }

  static async getStats(user_id, days = 30) {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT
          entity_type,
          entity_id,
          SUM(duration_seconds) as total_seconds,
          COUNT(*) as session_count
         FROM time_logs
         WHERE user_id = ?
         AND start_time >= datetime('now', '-' || ? || ' days')
         AND duration_seconds IS NOT NULL
         GROUP BY entity_type, entity_id
         ORDER BY total_seconds DESC`,
        [user_id, days],
        (err, stats) => {
          if (err) reject(err);
          resolve(stats || []);
        }
      );
    });
  }
}

module.exports = TimeLogModel;
