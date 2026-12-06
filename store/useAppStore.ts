import { create } from 'zustand';

export type Role = 'customer' | 'admin';

export interface ActionStep {
  id: string;
  action: string;
  params: Record<string, any>;
  status: 'pending' | 'success' | 'blocked' | 'failed';
  message: string;
  timestamp: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  description: string;
  specs: string[];
}

interface AppState {
  role: Role;
  activeTab: 'shop' | 'orders' | 'analytics';
  searchQuery: string;
  maxPrice: number | null;
  selectedProduct: Product | null;
  cart: Product[];
  products: Product[];
  orders: { id: string; item: string; amount: number; status: string }[];
  auditLog: ActionStep[];

  setRole: (role: Role) => void;
  setActiveTab: (tab: 'shop' | 'orders' | 'analytics') => void;
  setSelectedProduct: (product: Product | null) => void;
  addToCart: (product: Product) => void;
  removeFromCart: (index: number) => void;
  placeOrder: () => void;
  updateOrderStatus: (orderId: string, newStatus: string) => void;
  executeWorkflow: (steps: { action: string; params: Record<string, any> }[]) => Promise<void>;
  clearAuditLog: () => void;
}

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'P1',
    name: 'AeroBook Laptop 14',
    category: 'laptop',
    price: 55000,
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80',
    description: 'Lightweight 14-inch ultrabook built for coding, multitasking, and all-day portability.',
    specs: ['Intel Core i5 13th Gen', '16GB LPDDR5 RAM', '512GB NVMe SSD', '14" Full HD IPS Display', '1.28 kg • 12-hr Battery'],
  },
  {
    id: 'P2',
    name: 'ProStation Laptop X',
    category: 'laptop',
    price: 92000,
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
    description: 'High-performance workstation laptop engineered for AI workloads, 3D rendering, and heavy compilation.',
    specs: ['Intel Core i7 H-Series', '32GB DDR5 RAM', '1TB PCIe Gen4 SSD', '16" 2.5K 120Hz Display', 'RTX 4060 8GB Graphics'],
  },
  {
    id: 'P3',
    name: 'BudsAir Wireless',
    category: 'audio',
    price: 4500,
    image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80',
    description: 'Active noise-cancelling true wireless earbuds with low-latency mode and crisp dual-mic calls.',
    specs: ['42dB Hybrid ANC', '36-Hour Total Playback', 'Bluetooth 5.3 Multipoint', 'IPX5 Sweat & Water Resistant', 'Fast Charge: 10m = 3hrs'],
  },
  {
    id: 'P4',
    name: 'UltraWide Monitor 27',
    category: 'monitor',
    price: 24000,
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80',
    description: 'Color-calibrated 27-inch QHD IPS monitor with USB-C single-cable docking for clean desk setups.',
    specs: ['27" QHD (2560x1440) IPS', '100Hz Refresh Rate • 1ms', '99% sRGB Color Accuracy', 'USB-C 65W Power Delivery', 'Height & Tilt Adjustable Stand'],
  },
  {
    id: 'P5',
    name: 'CreatorBook Air 13',
    category: 'laptop',
    price: 48000,
    image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=800&q=80',
    description: 'Compact student and developer laptop with silent fanless cooling and fast SSD storage.',
    specs: ['Ryzen 5 7530U Processor', '16GB DDR4 RAM', '512GB NVMe SSD', '13.3" Anti-Glare FHD', '1.15 kg Ultra-Slim Chassis'],
  },
  {
    id: 'P6',
    name: 'StudioWave Over-Ear ANC',
    category: 'audio',
    price: 8900,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    description: 'Plush over-ear wireless headphones with deep bass, lossless USB-C audio, and marathon battery life.',
    specs: ['40mm Custom Drivers', '50-Hour Battery Backup', 'Dual-Device Multipoint', 'Memory Foam Ear Cushions', 'USB-C Wired + Bluetooth 5.3'],
  },
  {
    id: 'P7',
    name: 'MechKey 75 Wireless',
    category: 'accessories',
    price: 6200,
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
    description: 'Compact 75% hot-swappable mechanical keyboard with tactile switches and tri-mode connectivity.',
    specs: ['Hot-Swappable Tactile Switches', 'Tri-Mode: 2.4GHz / BT / USB-C', 'White/RGB Backlit Keycaps', '4000mAh Rechargeable Battery', 'Mac & Windows Keycap Set'],
  },
  {
    id: 'P8',
    name: 'ErgoGlide Pro Mouse',
    category: 'accessories',
    price: 2800,
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80',
    description: 'Sculpted ergonomic wireless mouse with silent clicks, high-DPI sensor, and thumb scroll wheel.',
    specs: ['4000 DPI Optical Sensor', 'Quiet Clicks (-90% Noise)', 'USB-C Fast Charging', 'Works on Glass & Wood', 'Ergonomic Right-Hand Grip'],
  },
];

export const useAppStore = create<AppState>((set, get) => ({
  role: 'customer',
  activeTab: 'shop',
  searchQuery: '',
  maxPrice: null,
  selectedProduct: null,
  cart: [],
  products: INITIAL_PRODUCTS,
  orders: [
    { id: 'ORD-101', item: 'AeroBook Laptop 14', amount: 55000, status: 'Delivered' },
    { id: 'ORD-102', item: 'BudsAir Wireless', amount: 4500, status: 'Payment Failed' },
  ],
  auditLog: [],

  setRole: (role) => set({ role }),
  setActiveTab: (activeTab) => set({ activeTab }),
  setSelectedProduct: (selectedProduct) => set({ selectedProduct }),
  addToCart: (product) =>
    set((state) => ({
      cart: [...state.cart, product],
      auditLog: [
        ...state.auditLog,
        {
          id: Math.random().toString(36).substring(2, 7).toUpperCase(),
          action: 'manual_add_to_cart',
          params: { productId: product.id },
          status: 'success',
          message: `Added '${product.name}' (₹${product.price.toLocaleString()}) to cart from product view`,
          timestamp: new Date().toLocaleTimeString(),
        },
      ],
    })),

    removeFromCart: (index) =>
    set((state) => {
      const removed = state.cart[index];
      const updatedCart = state.cart.filter((_, i) => i !== index);
      return {
        cart: updatedCart,
        auditLog: removed
          ? [
              ...state.auditLog,
              {
                id: Math.random().toString(36).substring(2, 7).toUpperCase(),
                action: 'remove_from_cart',
                params: { productId: removed.id },
                status: 'success',
                message: `Removed '${removed.name}' from cart`,
                timestamp: new Date().toLocaleTimeString(),
              },
            ]
          : state.auditLog,
      };
    }),

  placeOrder: () =>
    set((state) => {
      if (state.cart.length === 0) return state;
      const total = state.cart.reduce((sum, item) => sum + item.price, 0);
      const itemSummary =
        state.cart.length === 1
          ? state.cart[0].name
          : `${state.cart[0].name} + ${state.cart.length - 1} more`;
      const newOrderId = `ORD-${101 + state.orders.length}`;
      return {
        orders: [
          { id: newOrderId, item: itemSummary, amount: total, status: 'Processing' },
          ...state.orders,
        ],
        cart: [],
        activeTab: 'orders',
        auditLog: [
          ...state.auditLog,
          {
            id: Math.random().toString(36).substring(2, 7).toUpperCase(),
            action: 'place_order',
            params: { orderId: newOrderId, total },
            status: 'success',
            message: `Placed order ${newOrderId} (${itemSummary}) for ₹${total.toLocaleString()}`,
            timestamp: new Date().toLocaleTimeString(),
          },
        ],
      };
    }),

  updateOrderStatus: (orderId, newStatus) =>
    set((state) => {
      if (newStatus === 'Refunded' && state.role !== 'admin') {
        return {
          auditLog: [
            ...state.auditLog,
            {
              id: Math.random().toString(36).substring(2, 7).toUpperCase(),
              action: 'refund_order',
              params: { orderId },
              status: 'blocked',
              message: `Permission Denied: Role '${state.role}' cannot execute 'refund_order'. Switch to Admin.`,
              timestamp: new Date().toLocaleTimeString(),
            },
          ],
        };
      }
      return {
        orders: state.orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)),
        auditLog: [
          ...state.auditLog,
          {
            id: Math.random().toString(36).substring(2, 7).toUpperCase(),
            action: 'update_order',
            params: { orderId, status: newStatus },
            status: 'success',
            message: `Updated order ${orderId} status to '${newStatus}'`,
            timestamp: new Date().toLocaleTimeString(),
          },
        ],
      };
    }),

  clearAuditLog: () => set({ auditLog: [] }),

  executeWorkflow: async (steps) => {
    for (const step of steps) {
      await new Promise((res) => setTimeout(res, 600));

      const currentRole = get().role;
      const logId = Math.random().toString(36).substring(2, 7).toUpperCase();
      const time = new Date().toLocaleTimeString();

      if ((step.action === 'refund_order' || step.action === 'navigate_analytics') && currentRole !== 'admin') {
        set((state) => ({
          auditLog: [
            ...state.auditLog,
            {
              id: logId,
              action: step.action,
              params: step.params,
              status: 'blocked',
              message: `Permission Denied: Role '${currentRole}' cannot execute '${step.action}'. Switch to Admin.`,
              timestamp: time,
            },
          ],
        }));
        break;
      }

      if (step.action === 'navigate') {
        const target = step.params.tab as 'shop' | 'orders' | 'analytics';
        set({ activeTab: target });
        set((state) => ({
          auditLog: [...state.auditLog, { id: logId, action: step.action, params: step.params, status: 'success', message: `Navigated to ${target} view`, timestamp: time }],
        }));
      } else if (step.action === 'filter_products') {
        set({
          activeTab: 'shop',
          searchQuery: step.params.category || '',
          maxPrice: step.params.maxPrice || null,
        });
        set((state) => ({
          auditLog: [...state.auditLog, { id: logId, action: step.action, params: step.params, status: 'success', message: `Filtered products (Category: ${step.params.category || 'All'}, Max: ₹${step.params.maxPrice || 'Any'})`, timestamp: time }],
        }));
      } else if (step.action === 'add_cheapest_to_cart') {
        const { products, searchQuery, maxPrice, cart } = get();
        const filtered = products
          .filter((p) => (!searchQuery || p.category.includes(searchQuery.toLowerCase()) || p.name.toLowerCase().includes(searchQuery.toLowerCase())))
          .filter((p) => (!maxPrice || p.price <= maxPrice))
          .sort((a, b) => a.price - b.price);

        if (filtered.length === 0) {
          set((state) => ({
            auditLog: [...state.auditLog, { id: logId, action: step.action, params: step.params, status: 'failed', message: 'State Verification Failed: No matching product found to add.', timestamp: time }],
          }));
          break;
        }

        const chosen = filtered[0];
        set({ cart: [...cart, chosen] });
        set((state) => ({
          auditLog: [...state.auditLog, { id: logId, action: step.action, params: step.params, status: 'success', message: `Added '${chosen.name}' (₹${chosen.price.toLocaleString()}) to cart`, timestamp: time }],
        }));
      } else if (step.action === 'refund_order') {
        const orderId = step.params.orderId;
        const exists = get().orders.find((o) => o.id === orderId);
        if (!exists) {
          set((state) => ({
            auditLog: [...state.auditLog, { id: logId, action: step.action, params: step.params, status: 'failed', message: `Order ${orderId} not found`, timestamp: time }],
          }));
          break;
        }
        set((state) => ({
          activeTab: 'orders',
          orders: state.orders.map((o) => (o.id === orderId ? { ...o, status: 'Refunded' } : o)),
          auditLog: [...state.auditLog, { id: logId, action: step.action, params: step.params, status: 'success', message: `Processed refund for ${orderId}`, timestamp: time }],
        }));
      }
    }
  },
}));