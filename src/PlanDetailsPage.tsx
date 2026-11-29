import { useState, useEffect } from 'react';
import { useSearchParams, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, ShieldCheck, Info, X, Sparkles, Eye } from 'lucide-react';

import { usePricing } from './hooks/usePricing';
import { usePlanFeatures } from './hooks/usePlanFeatures';
import { SUPPORTED_COUNTRIES } from './utils/regionDetection';

// Gumroad payment links for Pakistan users
const gumroadLinks = {
  '1': 'https://inventorymaster24.gumroad.com/l/iehpjk',  // Basic Subscription
  '2': 'https://inventorymaster24.gumroad.com/l/tnmid',   // Advanced Subscription
  '3': 'https://inventorymaster24.gumroad.com/l/iekega',   // Premium Subscription
  '4': 'https://inventorymaster24.gumroad.com/l/cblls',    // Basic Lifetime
  '5': 'https://inventorymaster24.gumroad.com/l/dzcfp',    // Advanced Lifetime
  '6': 'https://inventorymaster24.gumroad.com/l/niwji',    // Premium Lifetime
};



export default function PlanDetailsPage() {
  const { 
    pricingData, 
    country: userCountry, 
    isPakistan, 
    selectCountry 
  } = usePricing();

  const { allFeatures } = usePlanFeatures();

  const { planId } = useParams<{ planId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [showImageModal, setShowImageModal] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  const cycle = searchParams.get('cycle') || 'yearly';
  const planTypeId = parseInt(searchParams.get('planTypeId') || '1');

  // Close tooltip when clicking outside
  useEffect(() => {
    const handleClickOutside = () => {
      if (activeTooltip) {
        setActiveTooltip(null);
      }
    };

    if (activeTooltip) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [activeTooltip]);

  // Synchronize local selectedCountry with hook's userCountry
  useEffect(() => {
    if (userCountry && !selectedCountry) {
      setSelectedCountry(userCountry);
    }
  }, [userCountry, selectedCountry]);

  // Update page title when navigating to this page
  useEffect(() => {
    const planNameMap: Record<string, string> = {
      basic: 'Basic',
      advanced: 'Advanced',
      premium: 'Premium'
    };
    const currentPlanId = planId && planNameMap[planId] ? planId : 'basic';
    const name = planNameMap[currentPlanId];
    const displayName = cycle === 'lifetime' ? `Lifetime ${name} Plan` : `${name} Plan`;
    document.title = `${displayName} - Inventoryplus plan and pricing`;
  }, [planId, cycle]);

  const countryMismatch = userCountry && selectedCountry && userCountry !== selectedCountry;

  // Handle country selection and fetch new prices
  const handleCountrySelection = async (country: string) => {
    setSelectedCountry(country);
    await selectCountry(country);
  };

  let finalPrice = 0;
  let currency = '$';
  let isDiscounted = false;

  if (pricingData) {
    const apiPlan = pricingData.find((p: any) => p.plan_type === planTypeId);
    if (apiPlan) {
      finalPrice = apiPlan.amount;
      currency = apiPlan.currencycode === 'INR' ? 'INR' : '$';
      
      const basicYearly = pricingData.find((p: any) => p.plan_type === 1);
      if (basicYearly && basicYearly.currencycode !== 'INR' && basicYearly.amount < 20) {
        isDiscounted = true;
      }
    }
  }
  
  const planNameMap: Record<string, string> = {
    basic: 'Basic',
    advanced: 'Advanced',
    premium: 'Premium'
  };

  const currentPlanId = planId && planNameMap[planId] ? planId : 'basic';
  const name = planNameMap[currentPlanId];
  const displayName = cycle === 'lifetime' ? `Lifetime ${name} Plan` : `${name} Plan`;
  const premiumYearlyPlan = pricingData?.find((p: any) => p.plan_type === 3);
  const premiumCloudBaseAmount = Number(premiumYearlyPlan?.amount ?? finalPrice);
  const premiumCloudCurrency = premiumYearlyPlan?.currencycode === 'INR' ? 'INR' : '$';
  const premiumCloudPricingText = premiumCloudBaseAmount > 0
    ? (premiumCloudCurrency === 'INR'
        ? `${premiumCloudBaseAmount}+500=${premiumCloudBaseAmount + 500} INR/year`
        : `${premiumCloudBaseAmount}+10=${(premiumCloudBaseAmount + 10).toFixed(2)} USD/year`)
    : (premiumCloudCurrency === 'INR' ? 'Premium yearly rate + 500 INR/year' : 'Premium yearly rate + 10 USD/year');

  return (
    <div className="pricing-app-container" style={{ maxWidth: '900px' }}>
      <button 
        className="btn mobile-compact-back-btn" 
        style={{ width: 'auto', background: 'transparent', color: 'var(--text-main)', border: '1px solid var(--card-border)' }}
        onClick={() => navigate('/')}
      >
        <ArrowLeft size={18} style={{ marginRight: '0.5rem' }} />
        Back to Pricing
      </button>

      <div className="glass" style={{ borderRadius: '24px', overflow: 'hidden' }}>
        <div className="mobile-compact-header" style={{ borderBottom: '1px solid var(--card-border)' }}>
          <div className="mobile-compact-gap" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
            <div>
              <h1 className="heading-xl" style={{ fontSize: '1.8rem', marginBottom: '0.25rem', background: 'white', WebkitBackgroundClip: 'text' }}>
                {displayName}
              </h1>
                <p className="text-muted" style={{ fontSize: '0.95rem' }}>You are selecting the best tools to grow your business.</p>
            </div>
            <div className="glass mobile-compact-card" style={{ borderRadius: '16px', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid var(--primary)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Total Investment</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ fontSize: '2.5rem', fontWeight: 700, lineHeight: 1 }}>{currency} {finalPrice}</div>
                {cycle === 'lifetime' && (currentPlanId === 'advanced' || currentPlanId === 'premium') && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                    <span style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', fontWeight: 700, letterSpacing: '0.5px', lineHeight: 1, marginBottom: '2px', boxShadow: '0 2px 4px rgba(16, 185, 129, 0.3)' }}>50% OFF</span>
                    <span style={{ textDecoration: 'line-through', fontSize: '0.85rem', color: '#94a3b8', fontWeight: 600, lineHeight: 1 }}>{currency}{finalPrice * 2}</span>
                  </div>
                )}
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>/{cycle === 'yearly' ? 'Year' : 'One-time'}</div>
              {userCountry && (
                <div>
                  {countryMismatch ? (
                    <div style={{ fontSize: '0.85rem', color: '#d97706', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(59, 130, 246, 0.3)', fontWeight: 500 }}>
                      <div style={{ marginBottom: '0.5rem' }}>📍 Timezone mismatch detected</div>
                      <select 
                        value={selectedCountry} 
                        onChange={(e) => handleCountrySelection(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '0.5rem',
                          borderRadius: '6px',
                          border: '1px solid rgba(217, 119, 6, 0.3)',
                          backgroundColor: 'white',
                          color: '#000',
                          fontSize: '0.85rem',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="">Select Country...</option>
                        {SUPPORTED_COUNTRIES.map(c => (
                          <option key={c} value={c}>{c === 'India' ? 'India (INR)' : c}</option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.85rem', color: 'var(--primary)', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(59, 130, 246, 0.3)', fontWeight: 500 }}>
                      📍 {userCountry}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="mobile-compact-body" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
          <div>

            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-main)' }}>Features Breakdown</h3>
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {allFeatures.map((feature, idx) => {
                const isIncluded = feature.plans.includes(currentPlanId);
                
                let displayString = feature.text;
                if (feature.id === 'system_use') {
                  if (currentPlanId === 'basic') displayString = 'Single system use, Only Single user login access with full permissions';
                  else if (currentPlanId === 'advanced') displayString = 'Multi-system use (Up to 2 systems in Same LAN), multiple user logins';
                  else displayString = 'Multi-system use (Up to 3 systems in Same LAN), Server Registration & Client Connection';
                }

                const isFlagship = (feature as any).isHighlighted || displayString.includes('InventoryPlus Online');
                const isWatermarkFeature = displayString.includes('with InventoryPlus Watermark') && isIncluded && currentPlanId === 'basic';
                const hasTooltip = (feature as any).tooltip;
                
                return (
                  <li key={idx} style={{ display: 'flex', alignItems: isFlagship ? 'center' : 'flex-start', marginBottom: '1rem', color: isIncluded ? 'var(--text-muted)' : '#64748b', lineHeight: 1.5, opacity: isIncluded ? 1 : 0.6, flexDirection: 'column', position: 'relative' }}>
                    <div style={{ display: 'flex', alignItems: isFlagship ? 'center' : 'flex-start', width: '100%', gap: '0.5rem' }}>
                      {isIncluded ? (
                        isFlagship ? (
                          <Sparkles size={20} color="var(--primary)" style={{ marginRight: '0.75rem', flexShrink: 0 }} />
                        ) : (
                          <CheckCircle size={20} color="var(--success)" style={{ marginRight: '0.75rem', flexShrink: 0, marginTop: '2px' }} />
                        )
                      ) : (
                        <X size={20} color="#64748b" style={{ marginRight: '0.75rem', flexShrink: 0, marginTop: isFlagship ? '0' : '2px' }} />
                      )}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', flex: 1 }}>
                        <span style={{ 
                          textDecoration: isIncluded ? 'none' : 'line-through',
                          fontWeight: isFlagship ? 700 : 'inherit',
                          color: isFlagship && isIncluded ? 'var(--primary)' : 'inherit',
                          background: isFlagship && isIncluded ? 'rgba(37, 99, 235, 0.1)' : 'transparent',
                          padding: isFlagship && isIncluded ? '0.25rem 0.5rem' : '0',
                          borderRadius: isFlagship ? '6px' : '0',
                          border: isFlagship && isIncluded ? '1px solid rgba(37, 99, 235, 0.2)' : 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem'
                        }}>
                          <span>{displayString.replace('Flagship: ', '')}</span>
                          {isWatermarkFeature && (
                            <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}>
                              <button
                                onClick={() => setShowImageModal(true)}
                                onMouseEnter={(e) => {
                                  const tooltip = e.currentTarget.nextElementSibling as HTMLElement;
                                  if (tooltip) tooltip.style.opacity = '1';
                                }}
                                onMouseLeave={(e) => {
                                  const tooltip = e.currentTarget.nextElementSibling as HTMLElement;
                                  if (tooltip) tooltip.style.opacity = '0';
                                }}
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  cursor: 'pointer',
                                  padding: '0 2px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  transition: 'all 0.2s ease',
                                  lineHeight: 1
                                }}
                                title="Click to view or hover for preview"
                              >
                                <Eye size={16} color="var(--primary)" style={{ flexShrink: 0 }} />
                              </button>
                              <div
                                style={{
                                  position: 'absolute',
                                  bottom: '120%',
                                  left: '50%',
                                  transform: 'translateX(-50%)',
                                  opacity: 0,
                                  pointerEvents: 'none',
                                  transition: 'opacity 0.2s ease',
                                  marginBottom: '0.5rem',
                                  zIndex: 50,
                                  whiteSpace: 'nowrap'
                                }}
                              >
                                <img
                                  src="https://inventoryplus.in/wp-content/uploads/2019/10/InvoiceWithWaterMark.jpg"
                                  alt="Invoice with watermark preview"
                                  style={{
                                    maxWidth: '250px',
                                    borderRadius: '8px',
                                    border: '2px solid var(--primary)',
                                    boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)'
                                  }}
                                />
                              </div>
                            </div>
                          )}
                          {hasTooltip && (
                            <div 
                              style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}
                              onMouseEnter={() => setActiveTooltip(`tooltip-${idx}`)}
                              onMouseLeave={() => setActiveTooltip(null)}
                            >
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveTooltip(activeTooltip === `tooltip-${idx}` ? null : `tooltip-${idx}`);
                                }}
                                style={{
                                  background: 'transparent',
                                  border: 'none',
                                  cursor: 'pointer',
                                  padding: '0 4px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  transition: 'all 0.2s ease',
                                  lineHeight: 1,
                                  width: '18px',
                                  height: '18px',
                                  borderRadius: '50%',
                                  backgroundColor: activeTooltip === `tooltip-${idx}` ? 'rgba(37, 99, 235, 0.2)' : 'transparent'
                                }}
                                title="More information"
                              >
                                <Info size={14} color="var(--primary)" style={{ flexShrink: 0 }} />
                              </button>
                              {activeTooltip === `tooltip-${idx}` && (
                                <div
                                  style={{
                                    position: 'absolute',
                                    bottom: '120%',
                                    left: '50%',
                                    transform: 'translateX(-50%)',
                                    backgroundColor: '#333',
                                    color: 'white',
                                    padding: '0.5rem 0.75rem',
                                    borderRadius: '6px',
                                    fontSize: '0.8rem',
                                    whiteSpace: 'normal',
                                    maxWidth: '200px',
                                    zIndex: 50,
                                    marginBottom: '0.5rem',
                                    textAlign: 'center',
                                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)'
                                  }}
                                >
                                  {(feature as any).tooltip}
                                  <div
                                    style={{
                                      position: 'absolute',
                                      bottom: '-5px',
                                      left: '50%',
                                      transform: 'translateX(-50%)',
                                      width: 0,
                                      height: 0,
                                      borderLeft: '5px solid transparent',
                                      borderRight: '5px solid transparent',
                                      borderTop: '5px solid #333'
                                    }}
                                  />
                                </div>
                              )}
                            </div>
                          )}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div>
            <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', color: 'var(--text-main)' }}>Purchase Summary</h3>
            
            <div style={{ background: '#f8fafc', padding: '1.5rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <div className="summary-row">
                <span className="text-muted">Plan</span>
                <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{name}</span>
              </div>
              <div className="summary-row">
                <span className="text-muted">Cycle</span>
                <span style={{ textTransform: 'capitalize', fontWeight: 600, color: 'var(--text-main)' }}>{cycle}</span>
              </div>
              <div className="summary-row" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem', marginBottom: '1rem' }}>
                <span className="text-muted">Region</span>
                <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{currency === 'INR' ? 'India' : 'International'} {isDiscounted ? '(Discount)' : ''}</span>
              </div>

              <div className="summary-row" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '1rem', marginBottom: '1rem', alignItems: 'flex-start' }}>
                <span className="text-muted" style={{ whiteSpace: 'nowrap' }}>Support</span>
                <span style={{ fontWeight: 600, color: 'var(--text-main)', textAlign: 'right' }}>
                  {currentPlanId === 'basic' && 'Email Support'}
                  {currentPlanId === 'advanced' && '2 Premium Support Tickets (Complimentary)'}
                  {currentPlanId === 'premium' && (currency === 'INR' ? '4 Premium Support Tickets (Worth ₹2,000)' : '4 Premium Support Tickets (Worth $40)')}
                </span>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '1.25rem', fontWeight: 600, marginBottom: '2rem' }}>
                <span>Total</span>
                <span style={{ color: 'var(--success)' }}>{currency} {finalPrice}</span>
              </div>

              {cycle === 'lifetime' && (
                <div style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: '1.5' }}>
                  <strong>Important Details:</strong>
                  <ul style={{ margin: '0.5rem 0 0 0', paddingLeft: '1.25rem' }}>
                    <li>One year free support & eight years of software upgrades.</li>
                    {currentPlanId === 'premium' && (
                      <>
                        <li>Includes 12 months of free online report access and cloud access features.</li>
                        <li>
                          Renewal top-up required after one year for continued service if online features are required ({currency === 'INR' ? 'Rs 750/Year' : '$10/Year'}).
                        </li>
                      </>
                    )}
                  </ul>
                </div>
              )}

              {isPakistan ? (
                // Pakistan user - show both Gumroad and alternate payment options
                <div style={{ display: 'flex', gap: '1rem', flexDirection: 'column' }}>
                  <button 
                    className="btn btn-success" 
                    style={{ padding: '1.25rem', fontSize: '1.1rem' }}
                    onClick={() => {
                      const gumroadLink = gumroadLinks[planTypeId.toString() as keyof typeof gumroadLinks];
                      if (gumroadLink) {
                        window.open(gumroadLink, '_blank');
                      }
                    }}
                  >
                    Pay with Gumroad
                  </button>
                  <button 
                    className="btn btn-success" 
                    style={{ padding: '1.25rem', fontSize: '1.1rem', opacity: 0.8 }}
                    onClick={() => {
                      let checkoutUrl = 'https://inventoryplus.in/price/checkout-global/';
                      
                      if (currency === 'INR') {
                        if (cycle === 'lifetime') {
                          if (planTypeId === 4) { 
                            checkoutUrl = 'https://inventoryplus.in/price/checkout-india/?iframe=https://services.inventoryplus.in/Payment/checkout.php?id=4';
                          } else if (planTypeId === 5) { 
                            checkoutUrl = 'https://inventoryplus.in/price/checkout-india/?iframe=https://services.inventoryplus.in/Payment/checkout.php?id=5';
                          } else if (planTypeId === 6) { 
                            checkoutUrl = 'https://inventoryplus.in/price/checkout-india/?iframe=https://services.inventoryplus.in/Payment/checkout.php?id=6';
                          }
                        } else {
                          if (planTypeId === 1) { 
                            checkoutUrl = 'https://inventoryplus.in/price/checkout-india/?iframe=https://services.inventoryplus.in/Payment/checkout.php?id=1';
                          } else if (planTypeId === 2) { 
                            checkoutUrl = 'https://inventoryplus.in/price/checkout-india/?iframe=https://services.inventoryplus.in/Payment/checkout.php?id=2';
                          } else if (planTypeId === 3) { 
                            checkoutUrl = 'https://inventoryplus.in/price/checkout-india/?iframe=https://services.inventoryplus.in/Payment/checkout.php?id=3';
                          }
                        }
                      } else {
                        if (cycle === 'lifetime') {
                          if (planTypeId === 4) { 
                            checkoutUrl = 'https://inventoryplus.in/price/checkout-global/?iframe=https://services.inventoryplus.in/Payment/razorpaycheckout.php?id=4';
                          } else if (planTypeId === 5) { 
                            checkoutUrl = 'https://inventoryplus.in/price/checkout-global/?iframe=https://services.inventoryplus.in/Payment/razorpaycheckout.php?id=5';
                          } else if (planTypeId === 6) { 
                            checkoutUrl = 'https://inventoryplus.in/price/checkout-global/?iframe=https://services.inventoryplus.in/Payment/razorpaycheckout.php?id=6';
                          }
                        } else {
                          if (planTypeId === 1) { 
                            checkoutUrl = 'https://inventoryplus.in/price/checkout-global/?iframe=https://services.inventoryplus.in/Payment/razorpaycheckout.php?id=1';
                          } else if (planTypeId === 2) { 
                            checkoutUrl = 'https://inventoryplus.in/price/checkout-global/?iframe=https://services.inventoryplus.in/Payment/razorpaycheckout.php?id=2';
                          } else if (planTypeId === 3) { 
                            checkoutUrl = 'https://inventoryplus.in/price/checkout-global/?iframe=https://services.inventoryplus.in/Payment/razorpaycheckout.php?id=3';
                          }
                        }
                      }
                      
                      window.location.href = checkoutUrl;
                    }}
                  >
                    Try Alternate Payment
                  </button>
                </div>
              ) : (
                // Non-Pakistan user - show regular checkout button
                <button 
                  className="btn btn-success" 
                  style={{ padding: '1.25rem', fontSize: '1.1rem' }}
                  onClick={() => {
                    let checkoutUrl = 'https://inventoryplus.in/price/checkout-global/';
                    
                    if (currency === 'INR') {
                      if (cycle === 'lifetime') {
                        // INR lifetime plans - use specific checkout URLs
                        if (planTypeId === 4) { // Basic lifetime
                          checkoutUrl = 'https://inventoryplus.in/price/checkout-india/?iframe=https://services.inventoryplus.in/Payment/checkout.php?id=4';
                        } else if (planTypeId === 5) { // Advanced lifetime
                          checkoutUrl = 'https://inventoryplus.in/price/checkout-india/?iframe=https://services.inventoryplus.in/Payment/checkout.php?id=5';
                        } else if (planTypeId === 6) { // Premium lifetime
                          checkoutUrl = 'https://inventoryplus.in/price/checkout-india/?iframe=https://services.inventoryplus.in/Payment/checkout.php?id=6';
                        }
                      } else {
                        // INR yearly plans - use iframe format for consistency
                        if (planTypeId === 1) { // Basic yearly
                          checkoutUrl = 'https://inventoryplus.in/price/checkout-india/?iframe=https://services.inventoryplus.in/Payment/checkout.php?id=1';
                        } else if (planTypeId === 2) { // Advanced yearly
                          checkoutUrl = 'https://inventoryplus.in/price/checkout-india/?iframe=https://services.inventoryplus.in/Payment/checkout.php?id=2';
                        } else if (planTypeId === 3) { // Premium yearly
                          checkoutUrl = 'https://inventoryplus.in/price/checkout-india/?iframe=https://services.inventoryplus.in/Payment/checkout.php?id=3';
                        }
                      }
                    } else {
                      if (cycle === 'lifetime') {
                        // USD lifetime plans - use Razorpay checkout URLs
                        if (planTypeId === 4) { // Basic lifetime
                          checkoutUrl = 'https://inventoryplus.in/price/checkout-global/?iframe=https://services.inventoryplus.in/Payment/razorpaycheckout.php?id=4';
                        } else if (planTypeId === 5) { // Advanced lifetime
                          checkoutUrl = 'https://inventoryplus.in/price/checkout-global/?iframe=https://services.inventoryplus.in/Payment/razorpaycheckout.php?id=5';
                        } else if (planTypeId === 6) { // Premium lifetime
                          checkoutUrl = 'https://inventoryplus.in/price/checkout-global/?iframe=https://services.inventoryplus.in/Payment/razorpaycheckout.php?id=6';
                        }
                      } else {
                        // USD yearly plans - use iframe format for consistency
                        if (planTypeId === 1) { // Basic yearly
                          checkoutUrl = 'https://inventoryplus.in/price/checkout-global/?iframe=https://services.inventoryplus.in/Payment/razorpaycheckout.php?id=1';
                        } else if (planTypeId === 2) { // Advanced yearly
                          checkoutUrl = 'https://inventoryplus.in/price/checkout-global/?iframe=https://services.inventoryplus.in/Payment/razorpaycheckout.php?id=2';
                        } else if (planTypeId === 3) { // Premium yearly
                          checkoutUrl = 'https://inventoryplus.in/price/checkout-global/?iframe=https://services.inventoryplus.in/Payment/razorpaycheckout.php?id=3';
                        }
                      }
                    }
                    
                    window.location.href = checkoutUrl;
                  }}
                >
                  Proceed to Checkout
                </button>
              )}
              
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginTop: '1rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ShieldCheck size={16} /> 256-bit Secure Checkout
                </div>
                <div>We accept all major global currencies</div>
                {isPakistan && (
                  <div style={{ marginTop: '0.5rem', padding: '0.75rem', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)', borderRadius: '6px', fontSize: '0.8rem', color: 'var(--primary)', textAlign: 'center' }}>
                    Pakistan users pay via Gumroad
                  </div>
                )}
              </div>

              {currentPlanId === 'premium' && (
                <div style={{ marginTop: '1rem', background: 'rgba(15, 23, 42, 0.04)', border: '1px solid rgba(15, 23, 42, 0.12)', padding: '1rem', borderRadius: '8px', fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: 1.55 }}>
                  <strong>Premium Subscription Note:</strong>
                  <ul style={{ margin: '0.5rem 0 0 0', paddingLeft: '1.25rem' }}>
                    <li>Cloud access preview available up to 31-Dec-2026.</li>
                    <li>After 31-Dec-2026, required an active InventoryPlus cloud subscription ({premiumCloudPricingText}) for web/mobile/desktop app.</li>
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {isDiscounted && (
          <div style={{ padding: '1.5rem 3rem', background: 'rgba(16, 185, 129, 0.1)', borderTop: '1px solid rgba(16, 185, 129, 0.2)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Info color="var(--success)" size={24} />
            <p style={{ margin: 0, color: 'var(--success)', fontSize: '0.95rem' }}>
              Your location qualifies for our regional discount program. The prices displayed already reflect this discount.
            </p>
          </div>
        )}
      </div>

      {/* Image Modal */}
      {showImageModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            backdropFilter: 'blur(4px)'
          }}
          onClick={() => setShowImageModal(false)}
        >
          <div
            style={{
              background: 'white',
              borderRadius: '12px',
              padding: '1.5rem',
              maxWidth: '90vw',
              maxHeight: '90vh',
              overflow: 'auto',
              position: 'relative',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowImageModal(false)}
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'rgba(0, 0, 0, 0.1)',
                border: 'none',
                borderRadius: '50%',
                width: '32px',
                height: '32px',
                padding: 0,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.background = 'rgba(0, 0, 0, 0.2)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.background = 'rgba(0, 0, 0, 0.1)';
              }}
            >
              <X size={20} color="#000" />
            </button>
            <img
              src="https://inventoryplus.in/wp-content/uploads/2019/10/InvoiceWithWaterMark.jpg"
              alt="Invoice with watermark"
              style={{
                width: '100%',
                height: 'auto',
                borderRadius: '8px',
                marginTop: '1rem'
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
