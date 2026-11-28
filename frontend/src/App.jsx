import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import Home from './pages/Home.jsx';
import BottomNav from './components/BottomNav.jsx';
import OfflineBanner from './components/OfflineBanner.jsx';
import StoreHeader from './components/StoreHeader.jsx';
import Protected from './components/Protected.jsx';
import { Empty, SkeletonLoader } from './components/Feedback.jsx';

const ReloadPrompt = lazy(() => import('./components/ReloadPrompt.jsx'));
const Catalog = lazy(() => import('./pages/Catalog.jsx'));
const Product = lazy(() => import('./pages/Product.jsx'));
const Cart = lazy(() => import('./pages/Cart.jsx'));
const Checkout = lazy(() => import('./pages/Checkout.jsx'));
const Discovery = lazy(() => import('./pages/Discovery.jsx'));
const ShoppingAssistant = lazy(() => import('./pages/ShoppingAssistant.jsx'));
const VisualSearch = lazy(() => import('./pages/VisualSearch.jsx'));
const AuthForm = lazy(() => import('./pages/AuthForm.jsx'));
const Account = lazy(() => import('./pages/Account.jsx'));
const Notifications = lazy(() => import('./pages/Notifications.jsx'));
const Orders = lazy(() => import('./pages/Orders.jsx'));
const Order = lazy(() => import('./pages/Order.jsx'));
const Admin = lazy(() => import('./pages/Admin.jsx'));

// Register the offline worker after the initial page has loaded and the browser has
// a chance to paint. The bounded idle timeout still installs it without user interaction.
function DeferredReloadPrompt() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let task;
    const supportsIdle = typeof window.requestIdleCallback === 'function';
    const schedule = () => {
      task = supportsIdle
        ? window.requestIdleCallback(() => setReady(true), { timeout: 1200 })
        : window.setTimeout(() => setReady(true), 0);
    };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });
    return () => {
      window.removeEventListener('load', schedule);
      if (task !== undefined) {
        if (supportsIdle) window.cancelIdleCallback(task);
        else window.clearTimeout(task);
      }
    };
  }, []);
  return ready ? <Suspense fallback={null}><ReloadPrompt /></Suspense> : null;
}

export default function App() {
  const { pathname, search } = useLocation();
  const previousPath = useRef(pathname);
  useEffect(() => {
    if (previousPath.current !== pathname) {
      previousPath.current = pathname;
      window.scrollTo(0, 0);
    }
    const heading = {
      '/products': 'Shop Bags', '/cart': 'Your Bag', '/checkout': 'Checkout', '/ai-assistant': 'Bag Finder', '/ai-assistant/chat': 'Shopping Assistant', '/ai-assistant/visual-search': 'Visual Bag Search', '/orders': 'Your Orders',
      '/notifications': 'Notifications', '/account': 'Account', '/login': 'Sign In', '/register': 'Create Account',
    }[pathname];
    document.title = heading ? heading + ' | Carry & Co.' : 'Carry & Co. | Everyday Bags';
  }, [pathname]);
  return <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <StoreHeader />
    <OfflineBanner />
    <main id="main-content" tabIndex={-1}>
      <Suspense fallback={<div className="content"><SkeletonLoader /></div>}>
        <Routes>
          <Route index element={<Home />} />
          <Route path="products" element={<Catalog key={search} />} />
          <Route path="products/:id" element={<Product />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Protected><Checkout /></Protected>} />
          <Route path="ai-assistant" element={<Discovery />} />
          <Route path="ai-assistant/chat" element={<ShoppingAssistant key={search} />} />
          <Route path="ai-assistant/visual-search" element={<VisualSearch />} />
          <Route path="login" element={<AuthForm key="login" mode="login" />} />
          <Route path="register" element={<AuthForm key="register" mode="register" />} />
          <Route path="account" element={<Protected><Account /></Protected>} />
          <Route path="notifications" element={<Protected><Notifications /></Protected>} />
          <Route path="orders" element={<Protected><Orders /></Protected>} />
          <Route path="orders/:id" element={<Protected><Order /></Protected>} />
          <Route path="payment/success" element={<Protected><Order key="success" paymentReturn="success" /></Protected>} />
          <Route path="payment/failed" element={<Protected><Order key="failed" paymentReturn="failed" /></Protected>} />
          <Route path="payment/cancelled" element={<Protected><Order key="cancelled" paymentReturn="cancelled" /></Protected>} />
          <Route path="admin/*" element={<Protected admin><Admin /></Protected>} />
          <Route path="*" element={<section className="content"><Empty title="We couldn’t find that page"><Link className="button" to="/products">Browse the shop</Link></Empty></section>} />
        </Routes>
      </Suspense>
    </main>
    <footer className="site-footer">
      <div className="footer-inner">
        <Link className="footer-brand" to="/">Carry &amp; Co.</Link>
        <nav aria-label="Footer navigation">
          <Link to="/products">Shop bags</Link>
          <Link to="/ai-assistant">AI tools</Link>
          <Link to="/orders">Orders</Link>
          <a href="/images/photos/credits.txt">Photo credits</a>
        </nav>
      </div>
    </footer>
    <BottomNav />
    <DeferredReloadPrompt />
  </>;
}
