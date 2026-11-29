/**
 * featuresData.ts
 * Master data source for all plan features.
 * Derive PLANS, MATRIX_FEATURES, and ALL_FEATURES from this master list
 * so that updates in one place reflect everywhere.
 */

export interface MasterFeature {
  id: string;
  name: string;
  // What to display in the comparison matrix for each plan
  matrix: {
    basic: boolean | string;
    advanced: boolean | string;
    premium: boolean | string;
  };
  // Should this feature be highlighted in the Plan Card?
  cardConfig?: {
    showInBasic?: boolean;
    showInAdvanced?: boolean;
    showInPremium?: boolean;
    isHighlighted?: boolean;
    isExtra?: boolean; // Show in the "Extra" section of Premium card
    customText?: string; // Override name for card display
    inrOnly?: boolean; // INR only feature
  };
  tooltip?: string;
  comingSoon?: boolean;
  inrOnly?: boolean;
}

export const MASTER_FEATURES: MasterFeature[] = [
  {
    id: 'billing_stock',
    name: 'Basic Billing & Stock',
    matrix: { basic: 'Basic Inventory and Billing', advanced: true, premium: true },
    cardConfig: { showInBasic: true, showInAdvanced: true, showInPremium: true, customText: 'Essential Billing, Accounting & Inventory Management' }
  },
  {
    id: 'single_user',
    name: 'Single System & User Access',
    matrix: { basic: 'Single System', advanced: 'Multi-System (2)', premium: 'Multi-System (3)' },
    cardConfig: { showInBasic: true }
  },
  {
    id: 'reports',
    name: 'Reports',
    matrix: { basic: 'With InventoryPlus Watermark', advanced: 'Without watermark', premium: 'Without watermark' },
    cardConfig: { 
      showInBasic: true, 
      showInAdvanced: true, 
      showInPremium: true,
      customText: 'Complete Reports' // Logic handles watermark suffix in components
    },
    tooltip: 'InventoryPlus watermark appears on printed invoices in Basic plan'
  },
  {
    id: 'barcode_scan',
    name: 'Multi-Format Barcode Scanning Support',
    matrix: { basic: false, advanced: true, premium: true },
    cardConfig: { showInAdvanced: true, showInPremium: false, isHighlighted: true } // Premium card covers this via broader cloud/mobile highlights
  },
  {
    id: 'template_edit',
    name: 'Report/Sales Bill Template Editing',
    matrix: { basic: false, advanced: 'Prebuilt Template Edit', premium: 'Advanced Template Designer' },
    cardConfig: { showInAdvanced: true, showInPremium: true, customText: 'Sales Bill Template Customization' },
    tooltip: 'Prebuilt template edit option available. Advanced template designer available in Premium plan.'
  },
  {
    id: 'report_builder',
    name: 'Custom Report Builder from Bill Templates',
    matrix: { basic: false, advanced: true, premium: true },
    cardConfig: { showInAdvanced: true, showInPremium: true, isExtra: true }
  },
  {
    id: 'product_expiry',
    name: 'Product Expiry Management',
    matrix: { basic: false, advanced: true, premium: true },
    cardConfig: { showInAdvanced: true, showInPremium: false }
  },
  {
    id: 'serial_batch',
    name: 'Serial & Batch Number Stock Handling',
    matrix: { basic: false, advanced: true, premium: true },
    cardConfig: { showInAdvanced: true, showInPremium: true, customText: 'Serial & Batch Number Management' }
  },
  {
    id: 'multi_system',
    name: 'Multi-System (Same LAN)',
    matrix: { basic: false, advanced: 'Up to 2', premium: 'Up to 3' },
    cardConfig: { 
      showInAdvanced: true, 
      showInPremium: true, 
      customText: 'Multi-System Support' 
    }
  },
  {
    id: 'gst_export',
    name: 'GST Extract & Custom Reports',
    matrix: { basic: false, advanced: 'Basic', premium: 'Export GST Compliance Taxation included' },
    cardConfig: { showInAdvanced: true, showInPremium: true, customText: 'GST Compliance Taxation', inrOnly: true },
    inrOnly: true,
    tooltip: 'Export GST Compliance Taxation not included'
  },
  {
    id: 'plugin',
    name: 'InventoryPlus Plugin',
    matrix: { basic: false, advanced: true, premium: true },
    cardConfig: { showInAdvanced: true, showInPremium: false }
  },
  {
    id: 'barcode_print',
    name: 'Barcode Label Printing',
    matrix: { basic: false, advanced: 'Basic', premium: 'Advanced with Import' },
    cardConfig: { showInAdvanced: true, showInPremium: true, customText: 'Barcode Label Printing' },
    tooltip: 'Advanced Barcode configuration not included'
  },
  {
    id: 'gdrive_backup',
    name: 'Google Drive Backup',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { showInPremium: true }
  },
  {
    id: 'remote_access',
    name: 'Remote Access',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { 
      showInPremium: true,
      isHighlighted: true,
      customText: 'Remote Access - Connect Shop from Home & Anywhere'
    },
    tooltip: 'Securely connect from your home computer or laptop to access live shop billing, stock, and reports in real time.'
  },
  {
    id: 'cloud_mobile',
    name: 'Cloud/Mobile Access',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { 
      showInPremium: true, 
      isHighlighted: true, 
      customText: 'InventoryPlus Cloud Support - Access Anywhere (Web, Mobile & Tablet)' 
    },
    comingSoon: true,
    tooltip: 'Preview version available up to 31-March-2027. After that, InventoryPlus Cloud subscription is required.'
  },
  {
    id: 'ai_purchase_import',
    name: 'AI Purchase Import from Image/PDF',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { 
      showInPremium: true, 
      isHighlighted: true, 
      customText: 'AI Purchase Import from Image/PDF' 
    },
    tooltip: 'Experimental feature, available on cloud for a limited time'
  },
  {
    id: 'online_reports',
    name: 'Online Reports Request (Mobile, Desktop, Tablet)',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { showInPremium: true, customText: 'Online Reports Request (Mobile, Desktop, Tablet)' },
    tooltip: 'All reports securely stored in cloud'
  },
  {
    id: 'dashboard_analytics',
    name: 'Advanced Dashboard & Business Analytics',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { showInPremium: true, isExtra: true }
  },
  {
    id: 'ai_voice_support',
    name: 'AI Voice Support',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { showInPremium: true, isExtra: true },
    tooltip: 'Available in InventoryPlus Online'
  },
  {
    id: 'service_management',
    name: 'Complete Service Management with History',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { showInPremium: true, customText: 'Work Orders, Job Tracking & Service Management' }
  },
  {
    id: 'branch_sync',
    name: 'Remote Branch Sync (Dropbox)',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { showInPremium: true, isExtra: true, customText: 'Dropbox Branch Synchronization' }
  },
  {
    id: 'scheduling',
    name: 'Automated Report Scheduling & Monitoring',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { showInPremium: true, isExtra: true }
  },
  {
    id: 'notifications',
    name: 'Smart Email & SMS Notifications',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { showInPremium: true, isExtra: true, customText: 'Smart Email & SMS Notifications* (SMS charges apply)' },
    tooltip: 'SMS charges apply separately'
  },
  {
    id: 'job_tracking',
    name: 'Work Order & Job Tracking',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { showInPremium: true, isExtra: true }
  },
  {
    id: 'multi_branch',
    name: 'Multi-Branch Management + Data Sync',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { showInPremium: true, isExtra: true, customText: 'Multi-Branch Management + Data Sync' }
  },
  {
    id: 'volume_bundle',
    name: 'Volume & Bundle Offer Sales',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { showInPremium: true, isExtra: true }
  },
  {
    id: 'coupon_management',
    name: 'Coupon Management',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { showInPremium: true, isExtra: true }
  },
  {
    id: 'sales_screen_layout_edit',
    name: 'Sales Screen Layout Edit',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { showInPremium: true, isExtra: true }
  },
  {
    id: 'physical_stock_verification',
    name: 'Physical Stock Verification',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { showInPremium: true, isExtra: true }
  },
  {
    id: 'doc_upload',
    name: 'Upload Documents on Sales',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { showInPremium: true, isExtra: true }
  },
  {
    id: 'po_generation',
    name: 'Automated Purchase Order Generation & Import',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { showInPremium: true, isExtra: true }
  },
  {
    id: 'restaurant_plugin',
    name: 'Restaurant Order Booking System Plugin',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { showInPremium: true, isExtra: true }
  },
  {
    id: 'dedicated_support',
    name: 'Dedicated Setup & Configuration Support',
    matrix: { basic: false, advanced: false, premium: true },
    cardConfig: { showInPremium: true, isExtra: true }
  },
];

// Helper to derive PLANS for PricingTable
export const getDerivedPlans = () => {
  const basePlans = [
    {
      id: 'basic',
      name: 'Basic',
      description: 'Perfect for Getting Started',
      yearlyId: 1,
      lifetimeId: 4,
      defaultPrice: { yearly: 599, lifetime: 4000 },
      tickets: 'Email Support'
    },
    {
      id: 'advanced',
      name: 'Advanced',
      description: 'For Growing Businesses',
      yearlyId: 2,
      lifetimeId: 5,
      defaultPrice: { yearly: 999, lifetime: 6000 },
      tickets: '2 Premium Support Tickets (Complimentary)'
    },
    {
      id: 'premium',
      name: 'Premium',
      description: 'Complete Business Solution',
      isPopular: true,
      yearlyId: 3,
      lifetimeId: 6,
      defaultPrice: { yearly: 1999, lifetime: 8000 },
      tickets: '4 Premium Support Tickets (Worth ₹2,000)'
    }
  ];

  return basePlans.map(plan => {
    const planFeatures = MASTER_FEATURES
      .filter(f => {
        // Remove 'reports' line from Premium card as it is applicable by default
        if (plan.id === 'premium' && f.id === 'reports') return false;
        return f.cardConfig?.[`showIn${plan.name}` as keyof typeof f.cardConfig];
      })
      .map(f => {
        let text = f.cardConfig?.customText || f.name;
        
        // Custom text for billing_stock per plan
        if (f.id === 'billing_stock') {
          if (plan.id === 'basic') text = 'Essential Basic Billing feature';
          else if (plan.id === 'premium') text = 'Advanced Inventory Management';
          else text = 'Essential Billing, Accounting & Inventory Management';
        }

        // Dynamic report text for cards
        if (f.id === 'reports') {
          text = plan.id === 'basic' ? 'Complete Reports with InventoryPlus Watermark' : 'Complete Reports without Watermark';
        }
        // Dynamic multi-system text for cards
        if (f.id === 'multi_system') {
          if (plan.id === 'advanced') text = 'Multi-System Support (Up to 2 Same LAN Systems)';
          if (plan.id === 'premium') text = 'Multi-System Support (3 Same LAN Systems with Server Registration)';
        }

        return {
          text,
          included: true, // If it's shown in the card, it's included (filtered above)
          isExtra: f.cardConfig?.isExtra,
          isHighlighted: f.cardConfig?.isHighlighted,
          tooltip: f.tooltip,
          inrOnly: f.inrOnly,
          comingSoon: f.comingSoon
        };
      });

    // Add specific exclusions if needed (optional)
    if (plan.id === 'basic') {
      planFeatures.push(
        { text: 'Barcode Scanning & Label Printing', included: false, isExtra: false, isHighlighted: false, tooltip: undefined, inrOnly: false, comingSoon: false },
        { text: 'Serial & Batch Number Stock Handling', included: false, isExtra: false, isHighlighted: false, tooltip: undefined, inrOnly: false, comingSoon: false },
        { text: 'GST Data Export', included: false, isExtra: false, isHighlighted: false, tooltip: undefined, inrOnly: false, comingSoon: false }
      );
    }
    if (plan.id === 'advanced') {
      planFeatures.push(
        { text: 'Google Drive Backup', included: false, isExtra: false, isHighlighted: false, tooltip: undefined, inrOnly: false, comingSoon: false },
        { text: 'Remote Access', included: false, isExtra: false, isHighlighted: false, tooltip: undefined, inrOnly: false, comingSoon: false },
        { text: 'Coupon Management', included: false, isExtra: false, isHighlighted: false, tooltip: undefined, inrOnly: false, comingSoon: false },
        { text: 'AI Purchase Import from Image/PDF', included: false, isExtra: false, isHighlighted: false, tooltip: 'Experimental feature, available on cloud for a limited time', inrOnly: false, comingSoon: false },
        { text: 'AI Voice Support', included: false, isExtra: false, isHighlighted: false, tooltip: 'Available in InventoryPlus Online', inrOnly: false, comingSoon: false }
      );
    }

    return { ...plan, features: planFeatures };
  });
};

// Helper to derive MATRIX_FEATURES for comparison
export const getDerivedMatrix = () => {
  return MASTER_FEATURES.map(f => ({
    name: f.cardConfig?.customText || f.name,
    basic: f.matrix.basic,
    advanced: f.matrix.advanced,
    premium: f.matrix.premium,
    inrOnly: f.inrOnly,
    tooltip: f.tooltip
  }));
};

// Helper to derive ALL_FEATURES for PlanDetailsPage
export const getDerivedDetailsFeatures = () => {
  // Start with a generic system_use entry that gets dynamically handled in the component
  const features: Array<{ text: string; plans: string[]; id?: string; tooltip?: string; isHighlighted?: boolean }> = [
    { text: 'Customize Dashboard with Background Images', plans: ['basic', 'advanced', 'premium'] },
    { id: 'system_use', text: '', plans: ['basic', 'advanced', 'premium'] }
  ];

  MASTER_FEATURES.forEach(f => {
    // Determine which plans include this feature
    const plans: string[] = [];
    if (f.matrix.basic !== false) plans.push('basic');
    if (f.matrix.advanced !== false) plans.push('advanced');
    if (f.matrix.premium !== false) plans.push('premium');

    // Skip redundant or base features if they are already handled by custom entries
    if (f.id === 'billing_stock' || f.id === 'single_user' || f.id === 'multi_system') return;

    if (f.id === 'reports') {
      // PlanDetailsPage handles watermark splitting by showing two different lines
      features.push({ text: 'Complete Reports with InventoryPlus Watermark', plans: ['basic'], tooltip: f.tooltip });
      features.push({ text: 'Complete Reports without Watermark', plans: ['advanced', 'premium'] });
      return;
    }

    features.push({
      text: f.cardConfig?.customText || f.name,
      plans,
      tooltip: f.tooltip,
      isHighlighted: f.cardConfig?.isHighlighted
    });
  });

  return features;
};

export interface PlanFeature {
  text: string;
  included: boolean;
  isExtra?: boolean;
  isHighlighted?: boolean;
  tooltip?: string;
  inrOnly?: boolean;
  comingSoon?: boolean;
}

export interface Plan {
  id: string;
  name: string;
  description: string;
  isPopular?: boolean;
  yearlyId: number;
  lifetimeId: number;
  defaultPrice: { yearly: number; lifetime: number };
  features: PlanFeature[];
  tickets?: string;
}
