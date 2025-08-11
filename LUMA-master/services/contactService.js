import ContactMessage from '../models/ContactMessage';
import { sendContactEmail } from './emailService';

export const createContactMessage = async (messageData) => {
  // Validate input
  if (!messageData.name || !messageData.email || !messageData.message) {
    throw new Error('Missing required fields');
  }

  // Save to database
  const message = new ContactMessage(messageData);
  await message.save();

  // Send email notification
  await sendContactEmail(messageData);

  return message;
};