const db = require('../config/database');

class SubtaskModel {
  static async create(subtaskData) {
    const { task_id, user_id, title, position } = subtaskData;
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO subtasks (task_id, user_id, title, position, completed) VALUES (?, ?, ?, ?, 0)',
        [task_id, user_id, title, position || 0],
        function(err) {
          if (err) reject(err);
          resolve({ id: this.lastID, ...subtaskData, completed: false });
        }
      );
    });
  }

  static async findByTask(task_id, user_id) {
    return new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM subtasks WHERE task_id = ? AND user_id = ? ORDER BY position ASC, created_at ASC',
        [task_id, user_id],
        (err, subtasks) => {
          if (err) reject(err);
          resolve(subtasks || []);
        }
      );
    });
  }

  static async findById(id, user_id) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM subtasks WHERE id = ? AND user_id = ?',
        [id, user_id],
        (err, subtask) => {
          if (err) reject(err);
          resolve(subtask);
        }
      );
    });
  }

  static async update(id, user_id, subtaskData) {
    const { title, position } = subtaskData;
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE subtasks SET title = ?, position = ? WHERE id = ? AND user_id = ?',
        [title, position, id, user_id],
        function(err) {
          if (err) reject(err);
          resolve({ changes: this.changes });
        }
      );
    });
  }

  static async toggleComplete(id, user_id, completed) {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE subtasks SET completed = ? WHERE id = ? AND user_id = ?',
        [completed ? 1 : 0, id, user_id],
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
        'DELETE FROM subtasks WHERE id = ? AND user_id = ?',
        [id, user_id],
        function(err) {
          if (err) reject(err);
          resolve({ changes: this.changes });
        }
      );
    });
  }

  static async getProgress(task_id, user_id) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT
          COUNT(*) as total,
          SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END) as completed
         FROM subtasks
         WHERE task_id = ? AND user_id = ?`,
        [task_id, user_id],
        (err, result) => {
          if (err) reject(err);
          resolve({
            total: result.total || 0,
            completed: result.completed || 0,
            percentage: result.total ? (result.completed / result.total) * 100 : 0
          });
        }
      );
    });
  }
}

module.exports = SubtaskModel;
