import React, { useState } from 'react';
import {
  X,
  Check,
  Sparkles,
  CreditCard,
  ShieldCheck,
  Building,
  User,
  Users,
  CheckCircle2,
  FileText,
  Download,
  Percent,
} from 'lucide-react';
import {
  SUBSCRIPTION_PLANS,
  subscriptionService,
} from '../../services/subscriptionService';
import { Subscription, SubscriptionPlanId, BillingInvoice } from '../../types';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({
  isOpen,
  onClose,
  userId,
}) => {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [selectedPlanId, setSelectedPlanId] = useState<SubscriptionPlanId>('FAMILY_PASS');
  const [schoolSeats, setSchoolSeats] = useState<number>(50);
  const [promoCode, setPromoCode] = useState<string>('');
  const [promoNotice, setPromoNotice] = useState<string | null>(null);

  // Checkout modal state
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [successReceipt, setSuccessReceipt] = useState<string | null>(null);

  // Invoices tab
  const [activeTab, setActiveTab] = useState<'PLANS' | 'INVOICES'>('PLANS');

  const subscription: Subscription = subscriptionService.getSubscription(userId);
  const invoices: BillingInvoice[] = subscriptionService.getBillingInvoices(userId);

  if (!isOpen) return null;

  const handleApplyPromo = () => {
    const res = subscriptionService.validatePromoCode(promoCode);
    setPromoNotice(res.message);
  };

  const handleStartCheckout = (planId: SubscriptionPlanId) => {
    setSelectedPlanId(planId);
    setSuccessReceipt(null);
    setIsCheckoutOpen(true);
  };

  const handleExecutePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    setTimeout(() => {
      const res = subscriptionService.upgradeSubscription(
        userId,
        selectedPlanId,
        billingCycle,
        selectedPlanId === 'SCHOOL_DISTRICT' ? schoolSeats : 1,
        promoCode
      );

      setIsProcessing(false);
      setSuccessReceipt(res.message);
    }, 1200);
  };

  const selectedPlan =
    SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlanId) || SUBSCRIPTION_PLANS[1];

  let rawPrice =
    billingCycle === 'annual' ? selectedPlan.priceAnnual : selectedPlan.priceMonthly;
  if (selectedPlan.id === 'SCHOOL_DISTRICT') {
    rawPrice = rawPrice * schoolSeats;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div
        className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#0b2149] via-[#12336e] to-[#1865f2] text-white p-6 relative shrink-0">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/10 text-amber-300 border border-white/20">
              Commercial Tier & School Seat Licensing
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black">
            Cambridge Stage 7 Membership & Institutional Plans
          </h2>
          <p className="text-xs sm:text-sm text-blue-200 mt-1 max-w-2xl">
            Choose the right tier for individual learners, families, or entire school district cohorts. Includes Stripe secure billing with COPPA/FERPA compliance.
          </p>

          {/* Tab & Billing Cycle Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-4 mt-6 pt-4 border-t border-white/10">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('PLANS')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                  activeTab === 'PLANS'
                    ? 'bg-white text-[#0b2149] shadow-sm'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                Subscription Tiers
              </button>
              <button
                onClick={() => setActiveTab('INVOICES')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  activeTab === 'INVOICES'
                    ? 'bg-white text-[#0b2149] shadow-sm'
                    : 'text-white hover:bg-white/10'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Invoices & Receipts ({invoices.length})</span>
              </button>
            </div>

            {activeTab === 'PLANS' && (
              <div className="flex items-center gap-2 bg-white/10 p-1 rounded-2xl border border-white/10">
                <button
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition ${
                    billingCycle === 'monthly' ? 'bg-[#1865f2] text-white shadow' : 'text-slate-300'
                  }`}
                >
                  Monthly
                </button>
                <button
                  onClick={() => setBillingCycle('annual')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold transition flex items-center gap-1 ${
                    billingCycle === 'annual' ? 'bg-emerald-600 text-white shadow' : 'text-slate-300'
                  }`}
                >
                  <span>Annual</span>
                  <span className="text-[10px] font-black uppercase px-1.5 py-0.2 rounded bg-amber-400 text-slate-950">
                    Save 20%
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 bg-slate-50/50">
          {activeTab === 'PLANS' && (
            <div className="space-y-6">
              {/* Active Plan Indicator */}
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="font-bold text-blue-900 text-sm">
                      Current Subscription: {subscription.planName.replace('_', ' ')}
                    </div>
                    <div className="text-blue-700 text-[11px]">
                      Status: <span className="font-bold uppercase text-emerald-700">{subscription.status}</span> • Renews on {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 font-mono text-[11px] text-slate-600">
                  <span>Customer ID: {subscription.stripeCustomerId}</span>
                </div>
              </div>

              {/* 3 Tier Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {SUBSCRIPTION_PLANS.map((plan) => {
                  const isCurrent = subscription.planName === plan.id;
                  const price =
                    billingCycle === 'annual' ? plan.priceAnnual : plan.priceMonthly;

                  return (
                    <div
                      key={plan.id}
                      className={`rounded-3xl p-6 border flex flex-col justify-between transition relative ${
                        plan.isPopular
                          ? 'bg-white border-blue-500 shadow-xl ring-2 ring-blue-500/20'
                          : 'bg-white border-slate-200 shadow-sm'
                      }`}
                    >
                      {plan.badgeText && (
                        <span
                          className={`absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider shadow-sm ${
                            plan.isPopular
                              ? 'bg-blue-600 text-white'
                              : 'bg-purple-600 text-white'
                          }`}
                        >
                          {plan.badgeText}
                        </span>
                      )}

                      <div className="space-y-4">
                        <div>
                          <h3 className="font-black text-slate-900 text-lg">{plan.name}</h3>
                          <p className="text-xs text-slate-500 mt-1 min-h-[36px]">
                            {plan.description}
                          </p>
                        </div>

                        {/* Price */}
                        <div className="pt-2 border-t border-slate-100">
                          {plan.id === 'FREE_EXPLORER' ? (
                            <div className="text-3xl font-black text-slate-900">$0</div>
                          ) : plan.id === 'SCHOOL_DISTRICT' ? (
                            <div>
                              <div className="flex items-baseline gap-1">
                                <span className="text-3xl font-black text-slate-900">
                                  ${price}
                                </span>
                                <span className="text-xs text-slate-500 font-semibold">
                                  /student/{billingCycle === 'annual' ? 'yr' : 'mo'}
                                </span>
                              </div>
                              <span className="text-[10px] text-purple-600 font-bold block mt-0.5">
                                Min. 25 seats • Bulk Licensing
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-baseline gap-1">
                              <span className="text-3xl font-black text-slate-900">
                                ${price}
                              </span>
                              <span className="text-xs text-slate-500 font-semibold">
                                /{billingCycle === 'annual' ? 'year' : 'month'}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Seat Selector for School District */}
                        {plan.id === 'SCHOOL_DISTRICT' && (
                          <div className="p-3 bg-purple-50 rounded-2xl border border-purple-100 space-y-1.5">
                            <label className="text-[10px] font-bold text-purple-800 uppercase block">
                              Select Cohort Seats ({schoolSeats} students):
                            </label>
                            <input
                              type="range"
                              min={25}
                              max={500}
                              step={25}
                              value={schoolSeats}
                              onChange={(e) => setSchoolSeats(Number(e.target.value))}
                              className="w-full accent-purple-600"
                            />
                            <div className="flex justify-between text-[10px] text-purple-700 font-semibold">
                              <span>25 seats</span>
                              <span>Est: ${(rawPrice).toFixed(2)}/{billingCycle === 'annual' ? 'yr' : 'mo'}</span>
                              <span>500 seats</span>
                            </div>
                          </div>
                        )}

                        {/* Features List */}
                        <ul className="space-y-2.5 pt-2 text-xs text-slate-600">
                          {plan.features.map((feat, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Upgrade / Select Button */}
                      <div className="pt-6 mt-4 border-t border-slate-100">
                        {isCurrent ? (
                          <div className="w-full py-2.5 rounded-2xl bg-slate-100 text-slate-600 font-bold text-xs text-center border border-slate-200">
                            Current Active Plan
                          </div>
                        ) : (
                          <button
                            onClick={() => handleStartCheckout(plan.id)}
                            className={`w-full py-2.5 rounded-2xl font-black text-xs shadow-md transition active:scale-95 ${
                              plan.isPopular
                                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                : 'bg-[#0b2149] hover:bg-[#12336e] text-white'
                            }`}
                          >
                            {plan.id === 'FREE_EXPLORER' ? 'Downgrade' : `Upgrade to ${plan.name.split(' ')[0]}`}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* INVOICES TAB */}
          {activeTab === 'INVOICES' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Stripe Payment History & Invoices
                  </h3>
                  <p className="text-xs text-slate-500">
                    Official VAT/Tax invoices generated for Cambridge Stage 7 subscription licenses.
                  </p>
                </div>
              </div>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden text-xs">
                {invoices.map((inv) => (
                  <div key={inv.id} className="p-4 flex items-center justify-between hover:bg-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div>
                        <div className="font-bold text-slate-900">{inv.number}</div>
                        <div className="text-slate-500 text-[11px]">
                          {inv.planDescription} • Paid on {inv.date}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="font-mono font-bold text-slate-900">${inv.amount.toFixed(2)}</span>
                      <button
                        onClick={() => window.print()}
                        className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 font-bold flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>PDF</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* CHECKOUT MODAL DRAWER */}
        {isCheckoutOpen && (
          <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-fade-in">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 sm:p-8 border border-slate-200 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  <h3 className="font-black text-slate-900 text-base">
                    Stripe Secure Checkout
                  </h3>
                </div>
                <button
                  onClick={() => setIsCheckoutOpen(false)}
                  className="p-1 rounded-full text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {successReceipt ? (
                <div className="space-y-4 text-center py-4">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <h4 className="font-black text-slate-900 text-lg">Payment Successful!</h4>
                  <p className="text-xs text-slate-600">{successReceipt}</p>
                  <button
                    onClick={() => {
                      setIsCheckoutOpen(false);
                      onClose();
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#0b2149] text-white font-bold text-xs"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleExecutePayment} className="space-y-4 text-xs">
                  {/* Order Summary */}
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
                    <div className="flex justify-between font-bold text-slate-800">
                      <span>{selectedPlan.name}</span>
                      <span className="font-mono">${rawPrice.toFixed(2)}</span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Billing Cycle: {billingCycle === 'annual' ? 'Annual (20% off)' : 'Monthly'}
                    </div>
                  </div>

                  {/* Promo Code Input */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700 uppercase tracking-wider block text-[10px]">
                      Academic Promo Code (e.g. CAMBRIDGE20):
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                        placeholder="CAMBRIDGE20"
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs uppercase"
                      />
                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        className="px-3 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800"
                      >
                        Apply
                      </button>
                    </div>
                    {promoNotice && (
                      <p className="text-[11px] text-emerald-600 font-bold mt-1">
                        {promoNotice}
                      </p>
                    )}
                  </div>

                  {/* Card Simulator */}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <label className="font-bold text-slate-700 uppercase tracking-wider block text-[10px]">
                      Card Details:
                    </label>
                    <input
                      type="text"
                      defaultValue="4242 •••• •••• 4242"
                      required
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        defaultValue="12/28"
                        required
                        className="px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs"
                        placeholder="MM/YY"
                      />
                      <input
                        type="text"
                        defaultValue="842"
                        required
                        className="px-3 py-2 rounded-xl border border-slate-300 font-mono text-xs"
                        placeholder="CVC"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md transition active:scale-95 flex items-center justify-center gap-2 mt-2"
                  >
                    {isProcessing ? 'Contacting Stripe...' : `Confirm & Pay $${rawPrice.toFixed(2)}`}
                  </button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
