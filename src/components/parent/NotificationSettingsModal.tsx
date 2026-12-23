import React from 'react';
import { EmailReportModal } from './EmailReportModal';

interface NotificationSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  parentId: string;
}

export const NotificationSettingsModal: React.FC<NotificationSettingsModalProps> = ({
  isOpen,
  onClose,
}) => {
  return <EmailReportModal isOpen={isOpen} onClose={onClose} initialTab="setup" />;
};
