/**
 * Service quản lý file-based storage
 * Xử lý đọc/ghi JSON files với atomic updates
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import logger from '../utils/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class StorageService {
  constructor() {
    this.storageDir = __dirname;
    this.usersFile = path.join(this.storageDir, 'users.json');
    this.transactionsFile = path.join(this.storageDir, 'transactions.json');
    
    // Khởi tạo files nếu chưa tồn tại
    this._initializeFiles();
  }

  /**
   * Khởi tạo các file JSON nếu chưa tồn tại
   * @private
   */
  _initializeFiles() {
    try {
      if (!fs.existsSync(this.usersFile)) {
        fs.writeFileSync(this.usersFile, '{}', 'utf-8');
        logger.info('Đã tạo file users.json');
      }

      if (!fs.existsSync(this.transactionsFile)) {
        fs.writeFileSync(this.transactionsFile, '{}', 'utf-8');
        logger.info('Đã tạo file transactions.json');
      }
    } catch (error) {
      logger.error('Lỗi khởi tạo storage files:', error);
      throw error;
    }
  }

  /**
   * Đọc file JSON
   * @private
   * @param {string} filePath 
   * @returns {Object}
   */
  _readFile(filePath) {
    try {
      const data = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      logger.error(`Lỗi đọc file ${filePath}:`, error);
      return {};
    }
  }

  /**
   * Ghi file JSON với atomic write
   * @private
   * @param {string} filePath 
   * @param {Object} data 
   */
  _writeFile(filePath, data) {
    try {
      const tempFile = `${filePath}.tmp`;
      const jsonData = JSON.stringify(data, null, 2);
      
      // Ghi vào file tạm
      fs.writeFileSync(tempFile, jsonData, 'utf-8');
      
      // Rename atomic (replace file gốc)
      fs.renameSync(tempFile, filePath);
    } catch (error) {
      logger.error(`Lỗi ghi file ${filePath}:`, error);
      throw error;
    }
  }

  // ============ USERS OPERATIONS ============

  /**
   * Lấy tất cả users
   * @returns {Object}
   */
  getUsers() {
    return this._readFile(this.usersFile);
  }

  /**
   * Lấy thông tin user theo Discord ID
   * @param {string} discordId 
   * @returns {Object|null}
   */
  getUser(discordId) {
    const users = this.getUsers();
    return users[discordId] || null;
  }

  /**
   * Lưu/cập nhật user
   * @param {string} discordId 
   * @param {string} mcUsername 
   * @returns {boolean}
   */
  saveUser(discordId, mcUsername) {
    try {
      const users = this.getUsers();
      users[discordId] = {
        mc_username: mcUsername,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      this._writeFile(this.usersFile, users);
      logger.info(`Đã lưu user: ${discordId} -> ${mcUsername}`);
      return true;
    } catch (error) {
      logger.error('Lỗi lưu user:', error);
      return false;
    }
  }

  /**
   * Kiểm tra xem Minecraft username đã được link chưa
   * @param {string} mcUsername 
   * @returns {string|null} Discord ID nếu đã link, null nếu chưa
   */
  findUserByMinecraftName(mcUsername) {
    const users = this.getUsers();
    for (const [discordId, userData] of Object.entries(users)) {
      if (userData.mc_username.toLowerCase() === mcUsername.toLowerCase()) {
        return discordId;
      }
    }
    return null;
  }

  // ============ TRANSACTIONS OPERATIONS ============

  /**
   * Lấy tất cả transactions
   * @returns {Object}
   */
  getTransactions() {
    return this._readFile(this.transactionsFile);
  }

  /**
   * Lấy transaction theo ID
   * @param {string} txId 
   * @returns {Object|null}
   */
  getTransaction(txId) {
    const transactions = this.getTransactions();
    return transactions[txId] || null;
  }

  /**
   * Tạo transaction mới
   * @param {string} txId 
   * @param {string} discordId 
   * @param {number} amount 
   * @returns {boolean}
   */
  createTransaction(txId, discordId, amount) {
    try {
      const transactions = this.getTransactions();
      transactions[txId] = {
        discord_id: discordId,
        amount: amount,
        status: 'PENDING',
        created_at: new Date().toISOString()
      };
      this._writeFile(this.transactionsFile, transactions);
      logger.info(`Đã tạo transaction: ${txId} - ${amount} VNĐ`);
      return true;
    } catch (error) {
      logger.error('Lỗi tạo transaction:', error);
      return false;
    }
  }

  /**
   * Cập nhật trạng thái transaction
   * @param {string} txId 
   * @param {string} status 
   * @returns {boolean}
   */
  updateTransactionStatus(txId, status) {
    try {
      const transactions = this.getTransactions();
      if (!transactions[txId]) {
        logger.warn(`Transaction không tồn tại: ${txId}`);
        return false;
      }
      
      transactions[txId].status = status;
      transactions[txId].updated_at = new Date().toISOString();
      
      this._writeFile(this.transactionsFile, transactions);
      logger.info(`Đã cập nhật transaction ${txId}: ${status}`);
      return true;
    } catch (error) {
      logger.error('Lỗi cập nhật transaction:', error);
      return false;
    }
  }

  /**
   * Lấy các transactions của user
   * @param {string} discordId 
   * @returns {Array}
   */
  getUserTransactions(discordId) {
    const transactions = this.getTransactions();
    return Object.entries(transactions)
      .filter(([_, tx]) => tx.discord_id === discordId)
      .map(([txId, tx]) => ({ txId, ...tx }));
  }
}

export default new StorageService();
