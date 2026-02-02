/**
 * Raumania Discord Bot
 * Bot nội bộ cho server Minecraft Raumania
 * Quản lý nạp tiền và liên kết tài khoản
 */

import { 
  Client, 
  GatewayIntentBits, 
  Collection, 
  REST, 
  Routes,
  ActivityType 
} from 'discord.js';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import yaml from 'js-yaml';
import logger from './utils/logger.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Validate required environment variables
const requiredEnvVars = ['DISCORD_BOT_TOKEN', 'DISCORD_CLIENT_ID', 'DISCORD_GUILD_ID'];
const missingEnvVars = requiredEnvVars.filter(varName => !process.env[varName]);

if (missingEnvVars.length > 0) {
  logger.error(`Thiếu biến môi trường: ${missingEnvVars.join(', ')}`);
  logger.error('Vui lòng tạo file .env từ .env.example và điền đầy đủ thông tin!');
  process.exit(1);
}

// Load config
let config;
try {
  const configPath = join(__dirname, 'config', 'config.yml');
  const configExamplePath = join(__dirname, 'config', 'config.example.yml');
  
  if (!fs.existsSync(configPath)) {
    if (fs.existsSync(configExamplePath)) {
      logger.warn('Không tìm thấy config.yml, copy từ config.example.yml...');
      fs.copyFileSync(configExamplePath, configPath);
      logger.info('Đã tạo config.yml từ config.example.yml');
    } else {
      logger.error('Không tìm thấy file config!');
      process.exit(1);
    }
  }
  
  const configFile = fs.readFileSync(configPath, 'utf8');
  config = yaml.load(configFile);
  logger.info('Đã load config thành công');
} catch (error) {
  logger.error('Lỗi load config:', error);
  process.exit(1);
}

// Create Discord client
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages
  ]
});

// Commands collection
client.commands = new Collection();

// Load commands
const commandsPath = join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

const commands = [];

for (const file of commandFiles) {
  const filePath = join(commandsPath, file);
  const command = await import(`file://${filePath}`);
  const commandData = command.default;
  
  // Lấy tên command từ config (nếu có)
  const commandName = file.replace('.js', '');
  const configuredName = config.commands?.[commandName] || commandName;
  
  // Set tên command từ config
  commandData.data.setName(configuredName);
  
  client.commands.set(configuredName, commandData);
  commands.push(commandData.data.toJSON());
  
  logger.info(`Loaded command: ${configuredName}`);
}

// Deploy commands
const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_BOT_TOKEN);

(async () => {
  try {
    logger.info(`Bắt đầu deploy ${commands.length} slash commands...`);

    // Deploy to guild (faster for development)
    const data = await rest.put(
      Routes.applicationGuildCommands(
        process.env.DISCORD_CLIENT_ID,
        process.env.DISCORD_GUILD_ID
      ),
      { body: commands }
    );

    logger.info(`Đã deploy thành công ${data.length} slash commands!`);
  } catch (error) {
    logger.error('Lỗi deploy commands:', error);
  }
})();

// Event: Bot ready
client.once('ready', () => {
  logger.info(`✅ Bot đã đăng nhập: ${client.user.tag}`);
  logger.info(`📊 Đang phục vụ ${client.guilds.cache.size} server(s)`);
  
  // Set activity
  if (config.bot?.activity) {
    const activityType = ActivityType[config.bot.activity.type] || ActivityType.Playing;
    client.user.setActivity(config.bot.activity.text, { type: activityType });
  }
});

// Event: Handle slash commands
client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);

  if (!command) {
    logger.warn(`Command không tồn tại: ${interaction.commandName}`);
    return;
  }

  try {
    await command.execute(interaction);
  } catch (error) {
    logger.error(`Lỗi execute command ${interaction.commandName}:`, error);
    
    const errorMessage = {
      content: '❌ Có lỗi xảy ra khi thực thi lệnh này!',
      ephemeral: true
    };
    
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(errorMessage);
    } else {
      await interaction.reply(errorMessage);
    }
  }
});

// Error handling
client.on('error', error => {
  logger.error('Discord client error:', error);
});

process.on('unhandledRejection', error => {
  logger.error('Unhandled promise rejection:', error);
});

process.on('SIGINT', () => {
  logger.info('Đang tắt bot...');
  client.destroy();
  process.exit(0);
});

process.on('SIGTERM', () => {
  logger.info('Đang tắt bot...');
  client.destroy();
  process.exit(0);
});

// Login
client.login(process.env.DISCORD_BOT_TOKEN)
  .catch(error => {
    logger.error('Lỗi login bot:', error);
    process.exit(1);
  });
