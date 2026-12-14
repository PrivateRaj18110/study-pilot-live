import { Subscription, SubscriptionPlan, SubscriptionPlanId, BillingInvoice } from '../types';

const STORAGE_KEY_SUBSCRIPTION = 'cambridge_stage7_subscription';
const STORAGE_KEY_INVOICES = 'cambridge_stage7_invoices';

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: 'FREE_EXPLORER',
    name: 'Free Explorer',
    priceMonthly: 0,
    priceAnnual: 0,
    description: 'Foundational trial for individual Stage 7 self-learners.',
    features: [
      'Access to Chapter 1 of each textbook',
      '10 interactive practice questions per day',
      'Standard progressive step hints',
      'Basic topic mastery indicators',
      'Digital scratchpad whiteboard',
    ],
  },
  {
    id: 'FAMILY_PASS',
    name: 'Cambridge Family Pass',
    priceMonthly: 14.99,
    priceAnnual: 143.9,
    description: 'Complete academic mastery for up to 4 children with live parent monitoring.',
    features: [
      'Full access to all 4 official Cambridge textbooks',
      'All 8 chapters, 16 topics & 64+ interactive assessments',
      'Unlimited AI Socratic Study Buddy with Voice TTS',
      'Timed Weekly Checkpoint Exam Papers with Cambridge bands',
      'Multi-child Parent Portal with printable report cards',
      'Resend Email Digests & Twilio SMS instant alerts',
      'Offline PWA study notes & sync cache',
    ],
    isPopular: true,
    badgeText: 'Most Popular for Families',
  },
  {
    id: 'SCHOOL_DISTRICT',
    name: 'School District Seat License',
    priceMonthly: 4.99, // per student/month
    priceAnnual: 47.9,
    description: 'Institutional license for Cambridge Lower Secondary schools and faculty.',
    features: [
      'All Family Pass features for enrolled students',
      'Teacher Dashboard with classroom roster supervision',
      'Classroom mastery heatmaps & diagnostic analytics',
      'Bulk homework assignments & weekly test scheduling',
      'Real-time collaborative study whiteboard rooms',
      'COPPA, FERPA & GDPR compliance audit logging',
      'Dedicated Cambridge Academic Support & Google SSO',
    ],
    badgeText: 'Enterprise & Schools',
  },
];

class SubscriptionService {
  private getStorage<T>(key: string, defaultValue: T): T {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : defaultValue;
    } catch {
      return defaultValue;
    }
  }

  private setStorage<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn(`Error writing to localStorage for key ${key}:`, e);
    }
  }

  getSubscription(userId: string): Subscription {
    const subs = this.getStorage<Record<string, Subscription>>(STORAGE_KEY_SUBSCRIPTION, {});
    if (subs[userId]) {
      return subs[userId];
    }

    // Default pre-seeded subscription for active demo users (Family Pass)
    const defaultSub: Subscription = {
      id: `sub-${userId}`,
      userId,
      stripeCustomerId: `cus_cambridge_${userId.replace(/[^a-zA-Z0-9]/g, '')}`,
      stripeSubscriptionId: `sub_live_stg7_${Date.now()}`,
      planName: 'FAMILY_PASS',
      status: 'ACTIVE',
      currentPeriodEnd: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString(),
      seatsTotal: 4,
      seatsUsed: 2,
      createdAt: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString(),
    };

    subs[userId] = defaultSub;
    this.setStorage(STORAGE_KEY_SUBSCRIPTION, subs);
    return defaultSub;
  }

  validatePromoCode(code: string): { valid: boolean; discountPercent: number; message: string } {
    const clean = code.trim().toUpperCase();
    if (clean === 'CAMBRIDGE20' || clean === 'CAMBRIDGE2026') {
      return {
        valid: true,
        discountPercent: 20,
        message: '20% Cambridge Academic Discount Applied!',
      };
    }
    if (clean === 'STAGE7FREE') {
      return {
        valid: true,
        discountPercent: 100,
        message: '100% Free First Month Scholar Grant Applied!',
      };
    }
    return {
      valid: false,
      discountPercent: 0,
      message: 'Invalid promo code. Try "CAMBRIDGE20" for 20% off.',
    };
  }

  upgradeSubscription(
    userId: string,
    planId: SubscriptionPlanId,
    billingCycle: 'monthly' | 'annual',
    seats: number = 1,
    promoCode?: string
  ): { success: boolean; message: string; subscription: Subscription } {
    const subs = this.getStorage<Record<string, Subscription>>(STORAGE_KEY_SUBSCRIPTION, {});
    const current = this.getSubscription(userId);

    const plan = SUBSCRIPTION_PLANS.find((p) => p.id === planId) || SUBSCRIPTION_PLANS[1];
    let basePrice = billingCycle === 'annual' ? plan.priceAnnual : plan.priceMonthly;
    if (planId === 'SCHOOL_DISTRICT') {
      basePrice = basePrice * Math.max(seats, 25);
    }

    let discount = 0;
    if (promoCode) {
      const pCheck = this.validatePromoCode(promoCode);
      if (pCheck.valid) {
        discount = (basePrice * pCheck.discountPercent) / 100;
      }
    }

    const finalAmount = Math.max(0, basePrice - discount);

    const updatedSub: Subscription = {
      ...current,
      planName: planId,
      status: 'ACTIVE',
      seatsTotal: planId === 'SCHOOL_DISTRICT' ? seats : planId === 'FAMILY_PASS' ? 4 : 1,
      currentPeriodEnd: new Date(
        Date.now() + (billingCycle === 'annual' ? 365 : 30) * 24 * 3600 * 1000
      ).toISOString(),
    };

    subs[userId] = updatedSub;
    this.setStorage(STORAGE_KEY_SUBSCRIPTION, subs);

    // Record invoice
    if (finalAmount > 0) {
      this.recordInvoice(userId, {
        id: `inv-${Date.now()}`,
        number: `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toISOString().split('T')[0],
        amount: Number(finalAmount.toFixed(2)),
        status: 'PAID',
        planDescription: `${plan.name} (${billingCycle === 'annual' ? 'Annual Billing' : 'Monthly'}) ${
          planId === 'SCHOOL_DISTRICT' ? `• ${seats} seats` : ''
        }`,
      });
    }

    return {
      success: true,
      message: `Successfully upgraded to ${plan.name}! Next billing date: ${new Date(
        updatedSub.currentPeriodEnd
      ).toLocaleDateString()}.`,
      subscription: updatedSub,
    };
  }

  cancelSubscription(userId: string): { success: boolean; message: string } {
    const subs = this.getStorage<Record<string, Subscription>>(STORAGE_KEY_SUBSCRIPTION, {});
    const current = this.getSubscription(userId);

    const updated: Subscription = {
      ...current,
      status: 'CANCELED',
    };

    subs[userId] = updated;
    this.setStorage(STORAGE_KEY_SUBSCRIPTION, subs);

    return {
      success: true,
      message: `Your subscription will cancel at the end of the current billing period (${new Date(
        current.currentPeriodEnd
      ).toLocaleDateString()}). You will still retain full access until then.`,
    };
  }

  getBillingInvoices(userId: string): BillingInvoice[] {
    const allInvoices = this.getStorage<Record<string, BillingInvoice[]>>(STORAGE_KEY_INVOICES, {});
    if (allInvoices[userId] && allInvoices[userId].length > 0) {
      return allInvoices[userId];
    }

    // Default pre-seeded invoice for demonstration
    const demoInvoices: BillingInvoice[] = [
      {
        id: 'inv-prev-1',
        number: 'INV-2026-8492',
        date: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString().split('T')[0],
        amount: 14.99,
        status: 'PAID',
        planDescription: 'Cambridge Family Pass (Monthly Subscription)',
      },
    ];

    allInvoices[userId] = demoInvoices;
    this.setStorage(STORAGE_KEY_INVOICES, allInvoices);
    return demoInvoices;
  }

  private recordInvoice(userId: string, invoice: BillingInvoice): void {
    const allInvoices = this.getStorage<Record<string, BillingInvoice[]>>(STORAGE_KEY_INVOICES, {});
    if (!allInvoices[userId]) {
      allInvoices[userId] = [];
    }
    allInvoices[userId].unshift(invoice);
    this.setStorage(STORAGE_KEY_INVOICES, allInvoices);
  }
}

export const subscriptionService = new SubscriptionService();
