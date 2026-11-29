import { useState, useEffect } from 'react';
import { Check, X, Info, Sparkles, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import { usePricing } from './hooks/usePricing';
import { usePlanFeatures } from './hooks/usePlanFeatures';

type BillingCycle = 'yearly' | 'lifetime';

import { Plan } from './data/featuresData';


export default function PricingTable() {
  const { 
    pricingData, 
    detectedCurrency, 
    loading, 
    error, 
    isUsingFallback 
  } = usePricing();

  const { plans, matrixFeatures } = usePlanFeatures();

  const [cycle, setCycle] = useState<BillingCycle>('yearly');
  const [expandedPlans, setExpandedPlans] = useState<Record<string, boolean>>({});
  const [showMatrix, setShowMatrix] = useState(false);
  const [showWatermarkModal, setShowWatermarkModal] = useState(false);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const navigate = useNavigate();

  // Update page title when on pricing table
  useEffect(() => {
    document.title = 'Inventoryplus plan and pricing';
  }, []);

  // Detect if device is touch-enabled
  useEffect(() => {
    const checkTouchDevice = () => {
      setIsTouchDevice(
        () => !!(typeof window !== 'undefined' &&
          ('ontouchstart' in window ||
            navigator.maxTouchPoints > 0 ||
            (navigator as any).msMaxTouchPoints > 0))
      );
    };
    checkTouchDevice();
  }, []);

  // Close tooltip when clicking outside on mobile
  useEffect(() => {
    const handleClickOutside = () => {
      if (activeTooltip && isTouchDevice) {
        setActiveTooltip(null);
      }
    };

    if (isTouchDevice && activeTooltip) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [activeTooltip, isTouchDevice]);

  const toggleExpand = (planId: string) => {
    setExpandedPlans(prev => ({ ...prev, [planId]: !prev[planId] }));
    
    // Auto-scroll to show the entire card with Buy Now button visible
    setTimeout(() => {
      const card = document.querySelector(`[data-plan-id="${planId}"]`);
      if (card) {
        const cardRect = card.getBoundingClientRect();
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const cardTop = cardRect.top + scrollTop;
        
        // Scroll 350px above the card to keep Buy Now button visible at bottom
        window.scrollTo({
          top: cardTop - 350,
          behavior: 'smooth'
        });
      }
    }, 50);
  };

  const handleBuy = (plan: Plan) => {
    const planTypeId = cycle === 'yearly' ? plan.yearlyId : plan.lifetimeId;
    navigate(`/buy/${plan.id}?cycle=${cycle}&planTypeId=${planTypeId}`);
  };

  const getPriceInfo = (plan: Plan) => {
    const planTypeId = cycle === 'yearly' ? plan.yearlyId : plan.lifetimeId;
    const apiPlan = pricingData?.find(p => p.plan_type === planTypeId);
    
    if (apiPlan) {
      return { price: apiPlan.amount, currency: apiPlan.currencycode === 'INR' ? 'INR' : '$' };
    }
    
    return { 
      price: cycle === 'yearly' ? plan.defaultPrice.yearly : plan.defaultPrice.lifetime, 
      currency: 'INR' 
    };
  };

  return (
    <div className="pricing-app-container" style={{ paddingBottom: '2rem' }}>
      {/* Error/Fallback Banner */}
      {error && (
        <div style={{ 
          background: isUsingFallback ? 'rgba(245, 158, 11, 0.1)' : 'rgba(239, 68, 68, 0.1)', 
          border: `1px solid ${isUsingFallback ? 'rgba(245, 158, 11, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
          padding: '1rem 1.5rem',
          borderRadius: '8px',
          marginBottom: '2rem',
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          color: isUsingFallback ? '#92400e' : '#991b1b'
        }}>
          <Info size={20} style={{ flexShrink: 0 }} />
          <span style={{ fontSize: '0.95rem' }}>
            {error}
            {isUsingFallback && ' — Prices are approximate. Actual pricing will update when service is available.'}
          </span>
        </div>
      )}

      <div className="text-center mb-8">
        
        {/* Modern Toggle Switch */}
        <div className="tabs-container">
          <div className="toggle-switch">
            <div
              className="toggle-slider"
              style={{
                transform: cycle === 'yearly' ? 'translateX(0%)' : 'translateX(100%)',
                left: cycle === 'yearly' ? '0%' : '0.35rem',
                transition: 'all 0.3s ease-in-out'
              }}
            />
            <button 
              className={`toggle-option ${cycle === 'yearly' ? 'active' : ''}`}
              onClick={() => setCycle('yearly')}
            >
              Yearly
            </button>
            <button 
              className={`toggle-option ${cycle === 'lifetime' ? 'active' : ''}`}
              onClick={() => setCycle('lifetime')}
            >
              Lifetime
              <span className="save-badge">Best Value!</span>
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        // Skeleton Loaders
        <div className="pricing-grid">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass pricing-card" style={{ height: '600px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="skeleton" style={{ height: '30px', width: '50%', margin: '0 auto' }}></div>
              <div className="skeleton" style={{ height: '15px', width: '80%', margin: '0 auto 2rem' }}></div>
              <div className="skeleton" style={{ height: '60px', width: '60%', margin: '0 auto' }}></div>
              <div style={{ flex: 1, marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {[1, 2, 3, 4, 5].map(j => <div key={j} className="skeleton" style={{ height: '20px', width: '100%' }}></div>)}
              </div>
              <div className="skeleton" style={{ height: '50px', width: '100%', borderRadius: '12px' }}></div>
            </div>
          ))}
        </div>
      ) : (
        <div
          className="pricing-grid"
          style={{ animation: 'fadeIn 0.6s ease-in' }}
        >
          {plans.map((plan: any) => {
            const { price, currency } = getPriceInfo(plan);

            return (
              <div key={plan.id} data-plan-id={plan.id} className={`glass pricing-card ${plan.isPopular ? 'popular' : ''}`} style={{ animation: 'slideUp 0.5s ease-out' }}>
                {plan.isPopular && <div className="popular-badge">MOST POPULAR</div>}
                
                <div className="text-center mb-4">
                  <h2 className="plan-name">{cycle === 'lifetime' ? 'Lifetime ' : ''}{plan.name}</h2>
                  <p className="text-muted">{plan.description}</p>
                </div>

                <div className="text-center">
                  <div className="plan-price-container">
                    <span className="plan-currency">{currency}</span>
                    <span
                      style={{
                        fontSize: '2.5rem',
                        fontWeight: 700,
                        transition: 'all 0.3s ease-in-out',
                        display: 'inline-block'
                      }}
                      className="plan-price"
                    >
                      {price}
                    </span>
                    {cycle === 'lifetime' && (plan.id === 'advanced' || plan.id === 'premium') && (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', marginLeft: '0.5rem', alignSelf: 'center' }}>
                        <span style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', fontWeight: 700, letterSpacing: '0.5px', lineHeight: 1, marginBottom: '2px', boxShadow: '0 2px 4px rgba(16, 185, 129, 0.3)' }}>50% OFF</span>
                        <span style={{ textDecoration: 'line-through', fontSize: '0.85rem', color: '#94a3b8', fontWeight: 600, lineHeight: 1 }}>{currency}{price * 2}</span>
                      </div>
                    )}
                  </div>
                  <div className="plan-duration">/{cycle === 'yearly' ? 'Year' : 'One-time'}</div>
                </div>

                <ul className="features-list">
                  {plan.features.map((feature: any, i: number) => {
                    if (feature.isExtra && !expandedPlans[plan.id]) return null;
                    if (feature.inrOnly && detectedCurrency !== 'INR') return null;
                    
                    const isHighlighted = feature.isHighlighted;
                    return (
                      <li 
                          key={i}
                          className="feature-item"
                          style={{
                            alignItems: isHighlighted ? 'center' : 'flex-start',
                            transition: 'opacity 0.3s ease-in'
                          }}
                        >
                          {feature.included ? (
                            isHighlighted ? (
                              <Sparkles size={18} color="var(--primary)" style={{ marginRight: '0.75rem', flexShrink: 0 }} />
                            ) : (
                              <Check size={18} className="feature-icon" />
                            )
                          ) : (
                            <X size={18} className="feature-icon missing" />
                          )}
                          <span style={{ 
                            opacity: feature.included ? 1 : 0.5,
                            fontWeight: isHighlighted ? 700 : 'inherit',
                            color: isHighlighted && feature.included ? 'var(--primary)' : 'inherit',
                            background: isHighlighted && feature.included ? 'rgba(37, 99, 235, 0.1)' : 'transparent',
                            padding: isHighlighted && feature.included ? '0.25rem 0.5rem' : '0',
                            borderRadius: isHighlighted ? '6px' : '0',
                            border: isHighlighted && feature.included ? '1px solid rgba(37, 99, 235, 0.2)' : 'none',
                            display: 'flex',
                            alignItems: 'center'
                          }}>
                            {feature.text.replace('Flagship: ', '')}
                            
                            {/* Interactive Tooltip */}
                            {feature.tooltip && (
                              <div 
                                className="tooltip-container"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (feature.text.includes('with InventoryPlus Watermark')) {
                                    setShowWatermarkModal(true);
                                  } else {
                                    setActiveTooltip(activeTooltip === `${plan.id}-${i}` ? null : `${plan.id}-${i}`);
                                  }
                                }}
                                onMouseEnter={() => {
                                  if (!isTouchDevice) {
                                    setActiveTooltip(`${plan.id}-${i}`);
                                  }
                                }}
                                onMouseLeave={() => {
                                  if (!isTouchDevice) {
                                    setActiveTooltip(null);
                                  }
                                }}
                                style={{ cursor: 'pointer' }}
                              >
                                {feature.text.includes('with InventoryPlus Watermark') ? (
                                  <Eye size={14} color="#94a3b8" />
                                ) : (
                                  <Info size={14} color="#94a3b8" />
                                )}
                                <span 
                                  className="tooltip-text"
                                  style={{
                                    visibility: activeTooltip === `${plan.id}-${i}` ? 'visible' : 'hidden',
                                    opacity: activeTooltip === `${plan.id}-${i}` ? 1 : 0
                                  }}
                                >
                                  {feature.tooltip}
                                </span>
                              </div>
                            )}
                          </span>
                        </li>
                      );
                    })}
                </ul>
                
                {plan.features.some((f: any) => f.isExtra) && (
                  <div style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
                    <button 
                      onClick={() => toggleExpand(plan.id)}
                      style={{ background: 'transparent', border: 'none', color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem', cursor: 'pointer' }}
                    >
                      {expandedPlans[plan.id] ? 'Show Less ∧' : `+ Show ${plan.features.filter((f: any) => f.isExtra).length} More Features ∨`}
                    </button>
                  </div>
                )}

                <div className="text-center text-muted" style={{ fontSize: '0.85rem', marginBottom: '1rem', marginTop: 'auto' }}>
                  {plan.id === 'basic' && (
                    <>Email Support</>
                  )}
                  {plan.id === 'advanced' && (
                    <>2 Premium Support Tickets (Complimentary)</>
                  )}
                  {plan.id === 'premium' && (
                    detectedCurrency === 'INR' ? '4 Premium Support Tickets (Worth ₹2,000)' : '4 Premium Support Tickets (Worth $40)'
                  )}
                </div>

                <button 
                  className={`btn ${plan.isPopular ? 'btn-success' : 'btn-primary'}`}
                  onClick={() => handleBuy(plan)}
                >
                  Buy Now
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Detailed Feature Matrix */}
      <div className="matrix-container" style={{ textAlign: 'center', marginTop: '2rem' }}>
        <button 
          onClick={() => {
            setShowMatrix(!showMatrix);
            // Auto-scroll to matrix when expanding
            if (!showMatrix) {
              setTimeout(() => {
                const matrixButton = document.querySelector('.matrix-container button');
                if (matrixButton) {
                  const buttonRect = matrixButton.getBoundingClientRect();
                  const scrollTop = window.scrollY || document.documentElement.scrollTop;
                  const buttonTop = buttonRect.top + scrollTop;
                  
                  // Scroll so button is at top with some padding
                  window.scrollTo({
                    top: buttonTop - 120,
                    behavior: 'smooth'
                  });
                }
              }, 100);
            }
          }}
          className="btn"
          style={{ background: 'transparent', border: '2px solid var(--card-border)', color: 'var(--text-main)', maxWidth: '300px', margin: '0 auto' }}
        >
          {showMatrix ? 'Hide Feature Comparison ∧' : 'Compare All Features ∨'}
        </button>

        {showMatrix && (
          <div 
            style={{
              opacity: showMatrix ? 1 : 0,
              maxHeight: showMatrix ? '5000px' : 0,
              overflow: 'clip',
              marginTop: '2rem',
              transition: 'all 0.4s ease-in-out'
            }}
            onAnimationEnd={() => {
              if (showMatrix) {
                setTimeout(() => {
                  const matrixContainer = document.querySelector('.matrix-table');
                  if (matrixContainer) {
                    matrixContainer.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }
                }, 100);
              }
            }}
          >
            <div className="matrix-container">
              <table className="matrix-table glass">
                <thead>
                  <tr>
                    <th>Feature</th>
                    <th>Basic</th>
                    <th>Advanced</th>
                    <th style={{ color: 'var(--primary)' }}>Premium</th>
                  </tr>
                </thead>
                <tbody>
                  {matrixFeatures.map((feat: any, idx: number) => {
                    if (feat.inrOnly && detectedCurrency !== 'INR') return null;
                    return (
                    <tr key={idx}>
                      <td>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'center' }}>
                          <span>{feat.name}</span>
                          {feat.tooltip && (
                            <div 
                              className="tooltip-container"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveTooltip(activeTooltip === `matrix-${idx}` ? null : `matrix-${idx}`);
                              }}
                              onMouseEnter={() => {
                                if (!isTouchDevice) {
                                  setActiveTooltip(`matrix-${idx}`);
                                }
                              }}
                              onMouseLeave={() => {
                                if (!isTouchDevice) {
                                  setActiveTooltip(null);
                                }
                              }}
                              style={{ cursor: 'pointer', display: 'inline-flex' }}
                            >
                              <Info size={14} color="#94a3b8" />
                              <span 
                                className="tooltip-text"
                                style={{
                                  visibility: activeTooltip === `matrix-${idx}` ? 'visible' : 'hidden',
                                  opacity: activeTooltip === `matrix-${idx}` ? 1 : 0
                                }}
                              >
                                {feat.tooltip}
                              </span>
                            </div>
                          )}
                        </div>
                      </td>
                      <td>{typeof feat.basic === 'boolean' ? (feat.basic ? <Check size={18} className="feature-icon" style={{margin:'0 auto'}}/> : <X size={18} className="feature-icon missing" style={{margin:'0 auto'}}/>) : feat.basic}</td>
                      <td>{typeof feat.advanced === 'boolean' ? (feat.advanced ? <Check size={18} className="feature-icon" style={{margin:'0 auto'}}/> : <X size={18} className="feature-icon missing" style={{margin:'0 auto'}}/>) : feat.advanced}</td>
                      <td style={{ fontWeight: 600 }}>{typeof feat.premium === 'boolean' ? (feat.premium ? <Check size={18} className="feature-icon" style={{margin:'0 auto'}}/> : <X size={18} className="feature-icon missing" style={{margin:'0 auto'}}/>) : feat.premium}</td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Watermark Preview Modal */}
      {showWatermarkModal && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '2rem'
          }}
          onClick={() => setShowWatermarkModal(false)}
        >
          <div 
            style={{
              backgroundColor: 'white',
              borderRadius: '16px',
              padding: '2rem',
              maxWidth: '600px',
              width: '100%',
              boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
              position: 'relative'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowWatermarkModal(false)}
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'transparent',
                border: 'none',
                fontSize: '2rem',
                cursor: 'pointer',
                color: '#94a3b8',
                padding: 0,
                width: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              ×
            </button>
            <h3 style={{ marginTop: 0, marginBottom: '1rem', color: 'var(--text-main)' }}>
              InventoryPlus Watermark Preview
            </h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
              The InventoryPlus watermark appears on printed invoices in the Basic plan. Upgrade to Advanced or Premium to remove it.
            </p>
            <img
              src="https://inventoryplus.in/wp-content/uploads/2019/10/InvoiceWithWaterMark.jpg"
              alt="Invoice with InventoryPlus watermark"
              style={{
                width: '100%',
                borderRadius: '8px',
                border: '1px solid var(--card-border)',
                marginBottom: '1rem'
              }}
            />
            <button
              onClick={() => setShowWatermarkModal(false)}
              style={{
                width: '100%',
                padding: '0.75rem',
                backgroundColor: 'var(--primary)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '1rem',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Close
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
