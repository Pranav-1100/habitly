const db = require('../config/database');

class CategoryModel {
  static async create(categoryData) {
    const { user_id, name, color, icon } = categoryData;
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO categories (user_id, name, color, icon) VALUES (?, ?, ?, ?)',
        [user_id, name, color, icon],
        function(err) {
          if (err) reject(err);
          resolve({ id: this.lastID, ...categoryData });
        }
      );
    });
  }

  static async findAll(user_id) {
    return new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM categories WHERE user_id = ? ORDER BY name ASC',
        [user_id],
        (err, categories) => {
          if (err) reject(err);
          resolve(categories || []);
        }
      );
    });
  }

  static async findById(id, user_id) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM categories WHERE id = ? AND user_id = ?',
        [id, user_id],
        (err, category) => {
          if (err) reject(err);
          resolve(category);
        }
      );
    });
  }

  static async update(id, user_id, categoryData) {
    const { name, color, icon } = categoryData;
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE categories SET name = ?, color = ?, icon = ? WHERE id = ? AND user_id = ?',
        [name, color, icon, id, user_id],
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
        'DELETE FROM categories WHERE id = ? AND user_id = ?',
        [id, user_id],
        function(err) {
          if (err) reject(err);
          resolve({ changes: this.changes });
        }
      );
    });
  }

  static async addToHabit(habit_id, category_id) {
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT OR IGNORE INTO habit_categories (habit_id, category_id) VALUES (?, ?)',
        [habit_id, category_id],
        function(err) {
          if (err) reject(err);
          resolve({ success: true });
        }
      );
    });
  }

  static async removeFromHabit(habit_id, category_id) {
    return new Promise((resolve, reject) => {
      db.run(
        'DELETE FROM habit_categories WHERE habit_id = ? AND category_id = ?',
        [habit_id, category_id],
        function(err) {
          if (err) reject(err);
          resolve({ changes: this.changes });
        }
      );
    });
  }

  static async getHabitCategories(habit_id) {
    return new Promise((resolve, reject) => {
      db.all(
        `SELECT c.* FROM categories c
         INNER JOIN habit_categories hc ON c.id = hc.category_id
         WHERE hc.habit_id = ?`,
        [habit_id],
        (err, categories) => {
          if (err) reject(err);
          resolve(categories || []);
        }
      );
    });
  }
}

module.exports = CategoryModel;
