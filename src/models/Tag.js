const db = require('../config/database');

class TagModel {
  static async create(tagData) {
    const { user_id, name, color } = tagData;
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO tags (user_id, name, color) VALUES (?, ?, ?)',
        [user_id, name, color],
        function(err) {
          if (err) reject(err);
          resolve({ id: this.lastID, ...tagData });
        }
      );
    });
  }

  static async findAll(user_id) {
    return new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM tags WHERE user_id = ? ORDER BY name ASC',
        [user_id],
        (err, tags) => {
          if (err) reject(err);
          resolve(tags || []);
        }
      );
    });
  }

  static async findById(id, user_id) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM tags WHERE id = ? AND user_id = ?',
        [id, user_id],
        (err, tag) => {
          if (err) reject(err);
          resolve(tag);
        }
      );
    });
  }

  static async update(id, user_id, tagData) {
    const { name, color } = tagData;
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE tags SET name = ?, color = ? WHERE id = ? AND user_id = ?',
        [name, color, id, user_id],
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
        'DELETE FROM tags WHERE id = ? AND user_id = ?',
        [id, user_id],
        function(err) {
          if (err) reject(err);
          resolve({ changes: this.changes });
        }
      );
    });
  }

  // Habit tags
  static async addToHabit(habit_id, tag_id) {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT OR IGNORE INTO habit_tags (habit_id, tag_id) VALUES (?, ?)',
        [habit_id, tag_id],
        function(err) {
          if (err) reject(err);
          resolve({ success: true });
        }
      );
    });
  }

  static async removeFromHabit(habit_id, tag_id) {
    return new Promise((resolve, reject) => {
      db.run(
        'DELETE FROM habit_tags WHERE habit_id = ? AND tag_id = ?',
        [habit_id, tag_id],
        function(err) {
          if (err) reject(err);
          resolve({ changes: this.changes });
        }
      );
    });
  }

  static async getHabitTags(habit_id) {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT t.* FROM tags t
         INNER JOIN habit_tags ht ON t.id = ht.tag_id
         WHERE ht.habit_id = ?`,
        [habit_id],
        (err, tags) => {
          if (err) reject(err);
          resolve(tags || []);
        }
      );
    });
  }

  // Task tags
  static async addToTask(task_id, tag_id) {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT OR IGNORE INTO task_tags (task_id, tag_id) VALUES (?, ?)',
        [task_id, tag_id],
        function(err) {
          if (err) reject(err);
          resolve({ success: true });
        }
      );
    });
  }

  static async removeFromTask(task_id, tag_id) {
    return new Promise((resolve, reject) => {
      db.run(
        'DELETE FROM task_tags WHERE task_id = ? AND tag_id = ?',
        [task_id, tag_id],
        function(err) {
          if (err) reject(err);
          resolve({ changes: this.changes });
        }
      );
    });
  }

  static async getTaskTags(task_id) {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT t.* FROM tags t
         INNER JOIN task_tags tt ON t.id = tt.tag_id
         WHERE tt.task_id = ?`,
        [task_id],
        (err, tags) => {
          if (err) reject(err);
          resolve(tags || []);
        }
      );
    });
  }
}

module.exports = TagModel;
