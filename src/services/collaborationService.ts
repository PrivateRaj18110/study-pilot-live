import { CollaborativeRoom, WhiteboardElement, WhiteboardParticipant } from '../types';

class CollaborationService {
  private activeRoom: CollaborativeRoom = {
    id: 'room-stage7-math-clinic',
    name: 'Stage 7 Math & Science Live Study Room',
    code: 'CAM-7A',
    hostTeacherName: 'Dr. Evelyn Vance',
    activeTopicTitle: '1.2 Algebraic Expressions, Formulae & Equations',
    participants: [
      {
        id: 'usr-teacher-evelyn',
        name: 'Dr. Evelyn Vance (Teacher)',
        role: 'TEACHER',
        color: '#8b5cf6',
        cursor: { x: 380, y: 190 },
        isSpeaking: true,
      },
      {
        id: 'usr-student-aarav',
        name: 'Aarav Sharma',
        role: 'STUDENT',
        color: '#1865f2',
        cursor: { x: 220, y: 310 },
        isSpeaking: false,
      },
      {
        id: 'usr-student-ananya',
        name: 'Ananya Sharma',
        role: 'STUDENT',
        color: '#00a60e',
        cursor: { x: 510, y: 280 },
        isSpeaking: false,
      },
    ],
    elements: [
      {
        id: 'el-formula-header',
        type: 'formula',
        text: 'Problem: Solve for x:  4(2x - 3) = 52',
        color: '#0b2149',
        x: 40,
        y: 60,
      },
      {
        id: 'el-sticky-rule',
        type: 'sticky',
        text: 'Step 1: Distribute 4 through brackets: 4 * 2x = 8x, 4 * (-3) = -12',
        color: '#fef3c7',
        x: 40,
        y: 130,
      },
      {
        id: 'el-step1-work',
        type: 'formula',
        text: '8x - 12 = 52',
        color: '#1e293b',
        x: 40,
        y: 220,
      },
      {
        id: 'el-step2-work',
        type: 'formula',
        text: '8x = 52 + 12 = 64  ==>  x = 8',
        color: '#00a60e',
        x: 40,
        y: 280,
      },
    ],
  };

  getRoom(): CollaborativeRoom {
    return this.activeRoom;
  }

  addElement(element: WhiteboardElement): void {
    this.activeRoom.elements.push(element);
  }

  clearElements(): void {
    this.activeRoom.elements = [];
  }

  toggleParticipantSpeaking(participantId: string): void {
    const p = this.activeRoom.participants.find((item) => item.id === participantId);
    if (p) {
      p.isSpeaking = !p.isSpeaking;
    }
  }

  updateCursor(participantId: string, x: number, y: number): void {
    const p = this.activeRoom.participants.find((item) => item.id === participantId);
    if (p) {
      p.cursor = { x, y };
    }
  }
}

export const collaborationService = new CollaborationService();
