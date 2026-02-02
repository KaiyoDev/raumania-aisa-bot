/**
 * Command: /status - Kiểm tra trạng thái giao dịch
 */

import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import storageService from '../storage/storageService.js';
import { isValidTransactionId } from '../utils/idGenerator.js';
import logger from '../utils/logger.js';

export default {
  data: new SlashCommandBuilder()
    .setName('status')
    .setDescription('Kiểm tra trạng thái giao dịch nạp tiền')
    .addStringOption(option =>
      option
        .setName('tx_id')
        .setDescription('Mã giao dịch (VD: TX1706889234567ABC)')
        .setRequired(true)
    ),

  async execute(interaction) {
    try {
      const txId = interaction.options.getString('tx_id');
      const discordId = interaction.user.id;

      // Validate format
      if (!isValidTransactionId(txId)) {
        return interaction.reply({
          content: '❌ Mã giao dịch không hợp lệ!\n' +
                   'Format đúng: `TX` + 13 số + 3 ký tự (VD: TX1706889234567ABC)',
          ephemeral: true
        });
      }

      // Lấy transaction
      const transaction = storageService.getTransaction(txId);

      if (!transaction) {
        return interaction.reply({
          content: `❌ Không tìm thấy giao dịch với mã: \`${txId}\`\n` +
                   'Vui lòng kiểm tra lại mã giao dịch.',
          ephemeral: true
        });
      }

      // Kiểm tra quyền xem (chỉ chủ transaction mới xem được)
      if (transaction.discord_id !== discordId) {
        return interaction.reply({
          content: '❌ Bạn không có quyền xem giao dịch này!',
          ephemeral: true
        });
      }

      // Lấy thông tin user
      const user = storageService.getUser(discordId);

      // Format số tiền
      const formattedAmount = transaction.amount.toLocaleString('vi-VN');

      // Status emoji và color
      const statusMap = {
        'PENDING': { emoji: '⏳', color: 0xFFA500, text: 'Chờ xác nhận' },
        'COMPLETED': { emoji: '✅', color: 0x00FF00, text: 'Hoàn thành' },
        'CANCELLED': { emoji: '❌', color: 0xFF0000, text: 'Đã hủy' },
        'PROCESSING': { emoji: '⚙️', color: 0x3498DB, text: 'Đang xử lý' }
      };

      const statusInfo = statusMap[transaction.status] || { 
        emoji: '❓', 
        color: 0x808080, 
        text: transaction.status 
      };

      // Tạo embed
      const embed = new EmbedBuilder()
        .setColor(statusInfo.color)
        .setTitle(`${statusInfo.emoji} Thông tin giao dịch`)
        .addFields(
          { name: '📝 Mã giao dịch', value: `\`${txId}\``, inline: true },
          { name: '💵 Số tiền', value: `**${formattedAmount} VNĐ**`, inline: true },
          { 
            name: '📱 Trạng thái', 
            value: `${statusInfo.emoji} **${statusInfo.text}**`, 
            inline: true 
          },
          { 
            name: '👤 Minecraft', 
            value: user ? `**${user.mc_username}**` : '_Chưa liên kết_', 
            inline: true 
          },
          { 
            name: '🕐 Ngày tạo', 
            value: new Date(transaction.created_at).toLocaleString('vi-VN'), 
            inline: true 
          }
        )
        .setFooter({ text: 'Raumania Minecraft Server' })
        .setTimestamp();

      // Thêm thông tin cập nhật nếu có
      if (transaction.updated_at) {
        embed.addFields({
          name: '🕐 Cập nhật lần cuối',
          value: new Date(transaction.updated_at).toLocaleString('vi-VN'),
          inline: true
        });
      }

      logger.info(`User ${interaction.user.tag} kiểm tra transaction ${txId}`);

      await interaction.reply({ embeds: [embed], ephemeral: true });

    } catch (error) {
      logger.error('Lỗi execute command /status:', error);
      await interaction.reply({
        content: '❌ Có lỗi xảy ra khi xử lý lệnh. Vui lòng liên hệ Admin!',
        ephemeral: true
      });
    }
  }
};
