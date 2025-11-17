const db = require('../config/database');

class CustomRewardModel {
  static async create(rewardData) {
    const { user_id, title, description, points_required, icon } = rewardData;
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO custom_rewards (user_id, title, description, points_required, icon) VALUES (?, ?, ?, ?, ?)',
        [user_id, title, description, points_required, icon],
        function(err) {
          if (err) reject(err);
          resolve({ id: this.lastID, ...rewardData });
        }
      );
    });
  }

  static async findAll(user_id) {
    return new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM custom_rewards WHERE user_id = ? ORDER BY is_redeemed ASC, points_required ASC',
        [user_id],
        (err, rewards) => {
          if (err) reject(err);
          resolve(rewards || []);
        }
      );
    });
  }

  static async findById(id, user_id) {
    return new Promise((resolve, reject) => {
      db.get(
        'SELECT * FROM custom_rewards WHERE id = ? AND user_id = ?',
        [id, user_id],
        (err, reward) => {
          if (err) reject(err);
          resolve(reward);
        }
      );
    });
  }

  static async findAvailable(user_id, currentPoints) {
    return new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM custom_rewards WHERE user_id = ? AND is_redeemed = 0 AND points_required <= ? ORDER BY points_required ASC',
        [user_id, currentPoints],
        (err, rewards) => {
          if (err) reject(err);
          resolve(rewards || []);
        }
      );
    });
  }

  static async update(id, user_id, rewardData) {
    const { title, description, points_required, icon } = rewardData;
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE custom_rewards SET title = ?, description = ?, points_required = ?, icon = ? WHERE id = ? AND user_id = ? AND is_redeemed = 0',
        [title, description, points_required, icon, id, user_id],
        function(err) {
          if (err) reject(err);
          resolve({ changes: this.changes });
        }
      );
    });
  }

  static async redeem(id, user_id) {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE custom_rewards SET is_redeemed = 1, redeemed_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ? AND is_redeemed = 0',
        [id, user_id],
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
        'DELETE FROM custom_rewards WHERE id = ? AND user_id = ? AND is_redeemed = 0',
        [id, user_id],
        function(err) {
          if (err) reject(err);
          resolve({ changes: this.changes });
        }
      );
    });
  }

  static async getStats(user_id) {
    return new Promise((resolve, reject) => {
      db.get(
        `SELECT
          COUNT(*) as total,
          SUM(CASE WHEN is_redeemed = 1 THEN 1 ELSE 0 END) as redeemed,
          SUM(CASE WHEN is_redeemed = 0 THEN 1 ELSE 0 END) as available
         FROM custom_rewards
         WHERE user_id = ?`,
        [user_id],
        (err, stats) => {
          if (err) reject(err);
          resolve(stats || { total: 0, redeemed: 0, available: 0 });
        }
      );
    });
  }
}

module.exports = CustomRewardModel;
