/**
 * Command: /nap - Tạo giao dịch nạp tiền
 */

import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import storageService from '../storage/storageService.js';
import { generateTransactionId } from '../utils/idGenerator.js';
import logger from '../utils/logger.js';

export default {
  data: new SlashCommandBuilder()
    .setName('nap')
    .setDescription('Tạo giao dịch nạp tiền vào server')
    .addIntegerOption(option =>
      option
        .setName('amount')
        .setDescription('Số tiền nạp (VNĐ)')
        .setRequired(true)
        .setMinValue(10000)
    ),

  async execute(interaction) {
    try {
      const amount = interaction.options.getInteger('amount');
      const discordId = interaction.user.id;

      // Validate amount
      if (amount < 10000) {
        return interaction.reply({
          content: '❌ Số tiền nạp tối thiểu là **10,000 VNĐ**',
          ephemeral: true
        });
      }

      // Kiểm tra xem user đã link Minecraft account chưa
      const user = storageService.getUser(discordId);
      if (!user) {
        return interaction.reply({
          content: '❌ Bạn chưa liên kết tài khoản Minecraft!\n' +
                   'Vui lòng sử dụng lệnh `/link <minecraft_username>` trước.',
          ephemeral: true
        });
      }

      // Tạo transaction ID
      const txId = generateTransactionId();

      // Lưu transaction
      const success = storageService.createTransaction(txId, discordId, amount);

      if (!success) {
        return interaction.reply({
          content: '❌ Có lỗi xảy ra khi tạo giao dịch. Vui lòng thử lại!',
          ephemeral: true
        });
      }

      // Format số tiền
      const formattedAmount = amount.toLocaleString('vi-VN');

      // Tạo embed response
      const embed = new EmbedBuilder()
        .setColor(0x00FF00)
        .setTitle('💰 Giao dịch nạp tiền đã được tạo')
        .setDescription('Vui lòng làm theo hướng dẫn bên dưới để hoàn tất nạp tiền')
        .addFields(
          { name: '📝 Mã giao dịch', value: `\`${txId}\``, inline: true },
          { name: '💵 Số tiền', value: `**${formattedAmount} VNĐ**`, inline: true },
          { name: '👤 Minecraft', value: `**${user.mc_username}**`, inline: true },
          { name: '📱 Trạng thái', value: '⏳ **PENDING** (Chờ xác nhận)', inline: false },
          { 
            name: '📋 Hướng dẫn thanh toán', 
            value: '```\n' +
                   '1. Chuyển khoản đến thông tin được cung cấp\n' +
                   '2. Nội dung chuyển khoản: ' + txId + '\n' +
                   '3. Vào server Minecraft và xác nhận với Admin\n' +
                   '4. Kiểm tra trạng thái: /status ' + txId + '\n' +
                   '```',
            inline: false 
          }
        )
        .setFooter({ text: 'Raumania Minecraft Server' })
        .setTimestamp();

      logger.info(`User ${interaction.user.tag} (${discordId}) tạo giao dịch ${txId} - ${amount} VNĐ`);

      await interaction.reply({ embeds: [embed], ephemeral: true });

    } catch (error) {
      logger.error('Lỗi execute command /nap:', error);
      await interaction.reply({
        content: '❌ Có lỗi xảy ra khi xử lý lệnh. Vui lòng liên hệ Admin!',
        ephemeral: true
      });
    }
  }
};
