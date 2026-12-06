'use client';

import { useState } from 'react';
import { useAppStore } from '../store/useAppStore';
import { Sparkles, ShieldAlert, CheckCircle2, XCircle, ShoppingCart, Terminal, X, Check } from 'lucide-react';

export default function WebIntentOS() {
  const [intentInput, setIntentInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [clarification, setClarification] = useState<string | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const {
    role, setRole, activeTab, setActiveTab,
    searchQuery, maxPrice, products, cart, orders,
    selectedProduct, setSelectedProduct, addToCart,
    removeFromCart, placeOrder, updateOrderStatus,
    auditLog, executeWorkflow, clearAuditLog
  } = useAppStore();

  const handleRunIntent = async (customQuery?: string) => {
    const query = customQuery || intentInput;
    if (!query.trim()) return;

    setLoading(true);
    setClarification(null);

    try {
      const res = await fetch('/api/parse-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ intent: query }),
      });
      const data = await res.json();

      if (data.clarification) {
        setClarification(data.clarification);
      } else if (data.steps) {
        await executeWorkflow(data.steps);
      }
    } finally {
      setLoading(false);
      setIntentInput('');
    }
  };

  const handleRunAllDemos = async () => {
    clearAuditLog();
    useAppStore.getState().setRole('customer');
    await handleRunIntent('Find laptops under 60000 and add the cheapest one to cart');
    await new Promise((r) => setTimeout(r, 800));
    await handleRunIntent('Refund order ORD-102');
    await new Promise((r) => setTimeout(r, 800));
    await handleRunIntent('Refund an order');
  };

  const visibleProducts = products
    .filter((p) => !searchQuery || p.category.includes(searchQuery.toLowerCase()) || p.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .filter((p) => !maxPrice || p.price <= maxPrice);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <header className="border-b border-slate-800 bg-slate-900/80 p-4 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="text-indigo-400 w-6 h-6" />
            <span className="font-bold text-lg tracking-tight">WebIntentOS</span>
            <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded">SNH-WD-05</span>
          </div>

          <div className="flex-1 w-full max-w-2xl flex gap-2">
            <input
              type="text"
              value={intentInput}
              onChange={(e) => setIntentInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleRunIntent()}
              placeholder="State your goal... e.g., 'Find laptops under 60000 and add cheapest to cart'"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-indigo-500"
            />
            <button
              onClick={() => handleRunIntent()}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
            >
              {loading ? 'Compiling...' : 'Execute'}
            </button>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-400">Role:</span>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as 'customer' | 'admin')}
              className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-indigo-300 font-medium"
            >
              <option value="customer">Customer</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </div>

        <div className="max-w-7xl mx-auto mt-3 flex flex-wrap gap-2 items-center text-xs">
          <span className="text-slate-400">Try Intents:</span>
          <button onClick={() => handleRunIntent('Find laptops under 60000 and add the cheapest one to cart')} className="bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-full text-slate-300">
            "Find laptops under 60k & add cheapest"
          </button>
          <button onClick={() => handleRunIntent('Refund order ORD-102')} className="bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-full text-slate-300">
            "Refund order ORD-102" (Tests RBAC)
          </button>
          <button onClick={() => handleRunIntent('Refund an order')} className="bg-slate-800 hover:bg-slate-700 px-2.5 py-1 rounded-full text-slate-300">
            "Refund an order" (Tests Clarification)
          </button>
          <button
            onClick={handleRunAllDemos}
            disabled={loading}
            className="bg-indigo-600/30 border border-indigo-500/50 hover:bg-indigo-600/50 px-2.5 py-1 rounded-full text-indigo-200 font-medium"
          >
            ▶ Run All 3 Scenarios
          </button>
        </div>

        {clarification && (
          <div className="max-w-7xl mx-auto mt-3 bg-amber-500/10 border border-amber-500/40 text-amber-300 px-4 py-2 rounded-lg text-sm">
            <strong>Clarification Needed:</strong> {clarification}
          </div>
        )}
      </header>

      <main className="max-w-7xl mx-auto w-full flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 p-6">
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
            <div className="flex gap-2">
              {(['shop', 'orders', 'analytics'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 rounded-lg text-sm capitalize ${activeTab === tab ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <button
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-2 text-sm bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-indigo-500/60 px-3 py-1.5 rounded-lg transition cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 text-indigo-400" />
              <span>Cart: <strong>{cart.length}</strong> items</span>
            </button>
          </div>

          {activeTab === 'shop' && (
            <div>
              <div className="flex flex-wrap gap-2 mb-3">
  {(['', 'laptop', 'audio', 'monitor', 'accessories'] as const).map((cat) => (
    <button
      key={cat || 'all'}
      onClick={() => useAppStore.setState({ searchQuery: cat, maxPrice: null })}
      className={`text-xs px-2.5 py-1 rounded-md capitalize border transition ${
        searchQuery === cat && !maxPrice
          ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200'
          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
      }`}
    >
      {cat || 'All Products (8)'}
    </button>
  ))}
</div>
              <div className="flex gap-2 mb-4 text-xs text-slate-400">
                <span>Active Filters:</span>
                <span className="text-indigo-300">{searchQuery || 'All Categories'}</span>
                <span>•</span>
                <span className="text-indigo-300">{maxPrice ? `Under ₹${maxPrice.toLocaleString()}` : 'No Price Limit'}</span>
                <span className="ml-auto text-slate-500">Click any product to view photo & specs</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {visibleProducts.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => setSelectedProduct(p)}
                    className="group cursor-pointer border border-slate-800 hover:border-indigo-500/60 bg-slate-950/60 rounded-xl overflow-hidden transition flex flex-col"
                  >
                    <div className="h-36 w-full overflow-hidden bg-slate-900 relative">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <span className="absolute top-2 right-2 bg-slate-950/80 text-indigo-300 text-[10px] px-2 py-0.5 rounded-full border border-slate-800">
                        View Details
                      </span>
                    </div>
                    <div className="p-4 flex justify-between items-center">
                      <div>
                        <p className="font-semibold group-hover:text-indigo-300 transition">{p.name}</p>
                        <p className="text-xs text-slate-400 capitalize">{p.category} • {p.specs[0]}</p>
                      </div>
                      <p className="font-bold text-indigo-400">₹{p.price.toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-3">
              {orders.map((o) => (
                <div key={o.id} className="border border-slate-800 bg-slate-950/60 p-4 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{o.id} — {o.item}</p>
                    <p className="text-xs text-slate-400">₹{o.amount.toLocaleString()}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-xs px-2.5 py-1 rounded-full ${
                      o.status === 'Refunded'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : o.status === 'Cancelled'
                        ? 'bg-rose-500/20 text-rose-300'
                        : 'bg-slate-800 text-slate-300'
                    }`}>
                      {o.status}
                    </span>

                    {o.status !== 'Cancelled' && o.status !== 'Refunded' && (
                      <button
                        onClick={() => updateOrderStatus(o.id, 'Cancelled')}
                        className="text-xs px-2.5 py-1 rounded-md bg-slate-800 hover:bg-rose-500/20 hover:text-rose-300 text-slate-300 border border-slate-700 transition"
                      >
                        Cancel Order
                      </button>
                    )}

                    {o.status !== 'Refunded' && (
                      <button
                        onClick={() => updateOrderStatus(o.id, 'Refunded')}
                        className="text-xs px-2.5 py-1 rounded-md bg-slate-800 hover:bg-indigo-500/20 hover:text-indigo-300 text-slate-300 border border-slate-700 transition"
                      >
                        Refund
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="p-6 text-center border border-dashed border-slate-700 rounded-lg">
              <p className="text-lg font-semibold text-indigo-300">Admin Revenue Analytics</p>
              <p className="text-sm text-slate-400 mt-1">Total Store GMV: ₹1,75,500 | Active Conversion: 4.8%</p>
            </div>
          )}
        </div>

 <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              <h2 className="font-semibold text-sm">Recent Activity</h2>
            </div>
            <button onClick={clearAuditLog} className="text-xs text-slate-400 hover:text-white">
              Clear
            </button>
          </div>

          <div className="space-y-3 overflow-y-auto max-h-[500px] text-xs">
            {auditLog.length === 0 && (
              <p className="text-slate-500 text-center py-8">
                No activity yet. Try typing a request above or click a quick demo button.
              </p>
            )}
            {auditLog.map((log) => {
              const friendlyTitle =
                log.action === 'filter_products'
                  ? 'Product Search Updated'
                  : log.action === 'add_cheapest_to_cart' || log.action === 'manual_add_to_cart'
                  ? 'Added to Cart'
                  : log.action === 'refund_order'
                  ? 'Order Refund Request'
                  : log.action === 'navigate' || log.action === 'navigate_analytics'
                  ? 'Switched Section'
                  : 'Action Update';

              const friendlyMessage = log.message.includes('Permission Denied')
                ? 'Only Admins can process refunds or open analytics. Switch your Role to Admin to continue.'
                : log.message;

              return (
                <div key={log.id} className="p-3 rounded-lg border border-slate-800 bg-slate-950 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-indigo-300">{friendlyTitle}</span>
                    {log.status === 'success' && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Done
                      </span>
                    )}
                    {log.status === 'blocked' && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-amber-400">
                        <ShieldAlert className="w-3.5 h-3.5" /> Admin Only
                      </span>
                    )}
                    {log.status === 'failed' && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-rose-400">
                        <XCircle className="w-3.5 h-3.5" /> Could Not Complete
                      </span>
                    )}
                  </div>
                  <p className="text-slate-300 leading-relaxed">{friendlyMessage}</p>
                  <p className="text-[10px] text-slate-500">{log.timestamp}</p>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div
          onClick={() => setSelectedProduct(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl"
          >
            <div className="relative h-60 w-full bg-slate-950">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedProduct(null)}
                className="absolute top-3 right-3 bg-slate-950/80 hover:bg-slate-800 text-slate-200 p-1.5 rounded-full border border-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
              <span className="absolute bottom-3 left-3 bg-indigo-600 text-white text-xs font-medium px-2.5 py-1 rounded-full capitalize">
                {selectedProduct.category}
              </span>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold text-white">{selectedProduct.name}</h3>
                  <p className="text-sm text-slate-400 mt-1">{selectedProduct.description}</p>
                </div>
                <span className="text-xl font-bold text-indigo-400 whitespace-nowrap">
                  ₹{selectedProduct.price.toLocaleString()}
                </span>
              </div>

              <div className="border-t border-slate-800 pt-4">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                  Key Features & Specifications
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-200">
                  {selectedProduct.specs.map((spec, idx) => (
                    <li key={idx} className="flex items-center gap-2 bg-slate-950/80 border border-slate-800 px-3 py-2 rounded-lg">
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => {
                    addToCart(selectedProduct);
                    setSelectedProduct(null);
                  }}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-lg text-sm flex items-center justify-center gap-2 transition"
                >
                  <ShoppingCart className="w-4 h-4" />
                  Add to Cart
                </button>
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Cart Modal */}
      {isCartOpen && (
        <div
          onClick={() => setIsCartOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-indigo-400" />
                <h3 className="text-lg font-bold text-white">Your Cart ({cart.length})</h3>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {cart.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-8">
                Your cart is empty. Add items from the shop or use an AI command above!
              </p>
            ) : (
              <>
                <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                  {cart.map((item, idx) => (
                    <div
                      key={`${item.id}-${idx}`}
                      className="flex items-center justify-between bg-slate-950 border border-slate-800 p-3 rounded-xl"
                    >
                      <div>
                        <p className="text-sm font-medium text-white">{item.name}</p>
                        <p className="text-xs text-indigo-400">₹{item.price.toLocaleString()}</p>
                      </div>
                      <button
                        onClick={() => removeFromCart(idx)}
                        className="text-xs text-rose-400 hover:text-rose-300 px-2 py-1 rounded bg-rose-500/10"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-800 pt-3 flex items-center justify-between text-sm">
                  <span className="text-slate-400">Total Amount</span>
                  <span className="text-lg font-bold text-white">
                    ₹{cart.reduce((sum, item) => sum + item.price, 0).toLocaleString()}
                  </span>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => {
                      placeOrder();
                      setIsCartOpen(false);
                    }}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2.5 rounded-lg text-sm transition"
                  >
                    Place Order
                  </button>
                  <button
                    onClick={() => setIsCartOpen(false)}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm transition"
                  >
                    Close
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}