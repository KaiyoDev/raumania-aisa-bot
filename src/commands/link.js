/**
 * Command: /link - Liên kết Discord với Minecraft account
 */

import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import storageService from '../storage/storageService.js';
import logger from '../utils/logger.js';

export default {
  data: new SlashCommandBuilder()
    .setName('link')
    .setDescription('Liên kết tài khoản Discord với Minecraft')
    .addStringOption(option =>
      option
        .setName('minecraft_username')
        .setDescription('Tên tài khoản Minecraft của bạn')
        .setRequired(true)
        .setMinLength(3)
        .setMaxLength(16)
    )
    .addBooleanOption(option =>
      option
        .setName('force')
        .setDescription('Ghi đè nếu đã liên kết trước đó (mặc định: false)')
        .setRequired(false)
    ),

  async execute(interaction) {
    try {
      const mcUsername = interaction.options.getString('minecraft_username');
      const force = interaction.options.getBoolean('force') || false;
      const discordId = interaction.user.id;

      // Validate Minecraft username (chỉ cho phép chữ, số và dấu gạch dưới)
      const usernameRegex = /^[a-zA-Z0-9_]{3,16}$/;
      if (!usernameRegex.test(mcUsername)) {
        return interaction.reply({
          content: '❌ Tên Minecraft không hợp lệ!\n' +
                   'Tên Minecraft chỉ được chứa chữ cái, số và dấu gạch dưới (_), ' +
                   'độ dài từ 3-16 ký tự.',
          ephemeral: true
        });
      }

      // Kiểm tra xem user đã link chưa
      const existingUser = storageService.getUser(discordId);
      
      if (existingUser && !force) {
        return interaction.reply({
          content: `❌ Bạn đã liên kết với tài khoản Minecraft: **${existingUser.mc_username}**\n\n` +
                   'Nếu muốn thay đổi, sử dụng lệnh với tham số `force: True`:\n' +
                   '`/link minecraft_username:TênMới force:True`',
          ephemeral: true
        });
      }

      // Kiểm tra xem Minecraft username đã được người khác link chưa
      const linkedDiscordId = storageService.findUserByMinecraftName(mcUsername);
      
      if (linkedDiscordId && linkedDiscordId !== discordId) {
        return interaction.reply({
          content: `❌ Tài khoản Minecraft **${mcUsername}** đã được liên kết bởi người dùng khác!\n` +
                   'Vui lòng liên hệ Admin nếu đây là tài khoản của bạn.',
          ephemeral: true
        });
      }

      // Lưu liên kết
      const success = storageService.saveUser(discordId, mcUsername);

      if (!success) {
        return interaction.reply({
          content: '❌ Có lỗi xảy ra khi lưu thông tin. Vui lòng thử lại!',
          ephemeral: true
        });
      }

      // Tạo embed response
      const embed = new EmbedBuilder()
        .setColor(0x00FF00)
        .setTitle('✅ Liên kết tài khoản thành công!')
        .setDescription('Tài khoản Discord của bạn đã được liên kết với Minecraft')
        .addFields(
          { 
            name: '👤 Discord', 
            value: `<@${discordId}>\n\`${interaction.user.tag}\``, 
            inline: true 
          },
          { 
            name: '🎮 Minecraft', 
            value: `**${mcUsername}**`, 
            inline: true 
          }
        )
        .addFields({
          name: '📌 Lưu ý',
          value: '• Bạn có thể sử dụng lệnh `/nap` để nạp tiền vào server\n' +
                 '• Sử dụng `/status <mã_giao_dịch>` để kiểm tra trạng thái\n' +
                 '• Liên hệ Admin nếu cần hỗ trợ',
          inline: false
        })
        .setFooter({ text: 'Raumania Minecraft Server' })
        .setTimestamp();

      const actionText = existingUser ? 'cập nhật' : 'liên kết';
      logger.info(
        `User ${interaction.user.tag} (${discordId}) ${actionText} Minecraft account: ${mcUsername}`
      );

      await interaction.reply({ embeds: [embed], ephemeral: true });

    } catch (error) {
      logger.error('Lỗi execute command /link:', error);
      await interaction.reply({
        content: '❌ Có lỗi xảy ra khi xử lý lệnh. Vui lòng liên hệ Admin!',
        ephemeral: true
      });
    }
  }
};
