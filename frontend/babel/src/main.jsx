import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { UserProvider } from './contexts/UserContext';
import { BookProvider } from './contexts/BookContext';
import { PackProvider } from './contexts/PackContext';
import { CartProvider } from './contexts/CartContext.jsx';
import { VideoProvider } from './contexts/VideoContext.jsx';
import { PurchaseProvider } from './contexts/PurchaseContext.jsx';
import { AdminProvider } from './contexts/AdminContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AdminProvider>
      <CartProvider>
        <BookProvider>
          <PackProvider>
            <UserProvider>
              <VideoProvider>
                <PurchaseProvider>
                  <App />
                </PurchaseProvider>
              </VideoProvider>
            </UserProvider>
          </PackProvider>
        </BookProvider>
      </CartProvider>
    </AdminProvider>
  </StrictMode>,
)
