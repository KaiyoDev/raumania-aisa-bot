/**
 * Logger utility với timestamps
 */

const LOG_LEVELS = {
  INFO: 'INFO',
  WARN: 'WARN',
  ERROR: 'ERROR',
  DEBUG: 'DEBUG'
};

class Logger {
  constructor() {
    this.colors = {
      INFO: '\x1b[36m',    // Cyan
      WARN: '\x1b[33m',    // Yellow
      ERROR: '\x1b[31m',   // Red
      DEBUG: '\x1b[35m',   // Magenta
      RESET: '\x1b[0m'
    };
  }

  _formatMessage(level, message) {
    const timestamp = new Date().toISOString();
    const color = this.colors[level] || '';
    const reset = this.colors.RESET;
    return `${color}[${timestamp}] [${level}]${reset} ${message}`;
  }

  info(message) {
    console.log(this._formatMessage(LOG_LEVELS.INFO, message));
  }

  warn(message) {
    console.warn(this._formatMessage(LOG_LEVELS.WARN, message));
  }

  error(message, error = null) {
    console.error(this._formatMessage(LOG_LEVELS.ERROR, message));
    if (error) {
      console.error(error);
    }
  }

  debug(message) {
    if (process.env.NODE_ENV === 'development') {
      console.log(this._formatMessage(LOG_LEVELS.DEBUG, message));
    }
  }
}

export default new Logger();
