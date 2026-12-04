// Nicholas Kulju
import useCurrentUser from "./hooks/useCurrentUser";
import SignUpForm from './components/SignUpForm'
import { useState, useEffect } from 'react'
import Header from "./components/Header"
import About from "./components/About"
import Footer from './components/Footer'
import Navigation from './components/Navigation'
import ItemCard from './components/ItemCard'
import ItemDetails from "./components/ItemDetails";
import './App.css'
import { Link, Route, Routes, BrowserRouter } from 'react-router-dom'
import ProtectedRoute from "./components/ProtectedRoute";

import { API_URL, API_ITEMS, AUTH_URL } from './config';
import useCart from "./hooks/useCart";

const Home = ({
    user,
    setUser,
    cart,
    addToCart,
    updateEnchantments,
    removeFromCart,
    cartLoading
}) => {
  const [items, setItems] = useState([]);
  const [enchantments, setEnchantments] = useState([])
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploadError, setUploadError] = useState(null);

  const cartTotal = cart.reduce((total, cartItem) => {
    const basePrice = cartItem.item?.price || 0;

    const enchantmentPrice = (cartItem.enchantments || []).reduce(
        (sum, enchant) => sum + (enchant.price || 0),
        0
    );

    return total + (basePrice + enchantmentPrice) * cartItem.quantity;
  }, 0);

  // Loading, fulfilled, rejected
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [itemsRes, enchantmentsRes] = await Promise.all([
          fetch(API_ITEMS),
          fetch(`${API_URL}/enchantments`)
        ]);

        if (!itemsRes.ok)
          throw new Error(`Items request failed: ${itemsRes.status}`);

        if (!enchantmentsRes.ok)
          throw new Error(`Enchantments request failed: ${enchantmentsRes.status}`);

        const [itemsData, enchantmentsData] = await Promise.all([
          itemsRes.json(),
          enchantmentsRes.json()
        ]);

        setItems(itemsData);
        setEnchantments(enchantmentsData);

      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  async function handleUploadImage(itemId, file) {
    setUploadError(null);
    try {
      const data = new FormData();
      data.append('image', file);
      const url = `${API_ITEMS}/${itemId}/image`;
      const res = await fetch(url, { 
        method: 'POST', 
        body: data,
        credentials: 'include'
      });
      const updated = await res.json();
      if (!res.ok) throw new Error(updated.error);
      setItems(prev => prev.map(item => item._id === updated._id ? updated : item));
    } catch (err) {
      setUploadError(err.message);
    }
  }

  return (
    <>
      {/* Status messages displayed on loading and failure */}
      {loading && (<p className="status-message-loading">Loading items...</p>)}
      {error && (<p className="status-message-loading">Could not load items: {error}</p>)}
      {uploadError && (<p className="upload-error-message">Could not upload image:{uploadError}</p>)}

      <div className='item-grid'>
          {loading ? null : error ? null : items.length === 0 ? (
              <span>Check back later for our offerings</span>
          ) : (
              items.map((item) => (
                <ItemCard
                  key={item._id}
                  id={item._id}
                  name={item.name}
                  price={item.price}
                  category={item.category}
                  currentEnchants={item.enchantments}
                  imageFile={item.imageFile}
                  mode="shop"
                  onAddToCart={user ? addToCart : undefined}
                  onUploadImage={(file) => handleUploadImage(item._id, file)}
                />
              ))
          )}
      </div>
      {user && (
        <>
          <Link to="/create">Create Item</Link>

          <div className="cart">
            <h2>Your Cart</h2>
            <header className="cart">
              Cart total: {cartTotal}g
            </header>

            {cartLoading ? (
              <p>Loading cart...</p>
            ) : cart.length === 0 ? (
              <p>Your cart is empty.</p>
            ) : (
                  <div className="item-grid">
                    {cart.map((cartItem) => {
                      const item = cartItem.item;

                      if (!item) return null;

                      return (
                          <ItemCard
                              key={cartItem._id}
                              id={item._id}
                              name={item.name}
                              price={item.price}
                              category={item.category}
                              currentEnchants={cartItem.enchantments || []}
                              possibleEnchantments={enchantments.filter(enchant =>
                                  enchant.category.some(category =>
                                      (category._id || category).toString() ===
                                      (item.category._id || item.category).toString()
                                  )
                              )}
                              imageFile={item.imageFile}
                              quantity={cartItem.quantity}
                              mode="cart"
                              onAddEnchant={(enchantments) =>
                                  updateEnchantments(cartItem._id, enchantments)
                              }
                              onRemoveFromCart={() =>
                                  removeFromCart(cartItem._id)
                              }
                          />
                      );
                    })}
                  </div>
            )}
          </div>
        </>
    )}
      <About/>
      <Footer/>
    </>
  )
}

function App() {
  const { user, setUser, loading: authLoading } = useCurrentUser();
  
  const {
    cart,
    addToCart,
    updateEnchantments,
    removeFromCart,
    cartLoading
  } = useCart(user);

  if (authLoading) return <p>Loading...</p>;

  async function handleLogout() {
    try {
        const response = await fetch(`${AUTH_URL}/logout`, {
            method: "POST",
            credentials: "include"
        });

        if (!response.ok) {
            throw new Error("Logout failed");
        }

        setUser(null);
    } catch (err) {
        console.error(err.message);
    }
  }

  return (
    <BrowserRouter>
      <Navigation
        user={user}
        onLogout={handleLogout}
      />
      <Header username={user?.username}/>
      <Routes>
        <Route path="/" element={          
          <Home
            user={user}
            setUser={setUser}
            cart={cart}
            addToCart={addToCart}
            updateEnchantments={updateEnchantments}
            removeFromCart={removeFromCart}
            cartLoading={cartLoading}
          />          
        }/>
        <Route path="/register" element={ <SignUpForm onAuthSuccess={setUser} /> } />
        <Route 
          path="/:id" 
          element={ 
            <ProtectedRoute user={user}>
              <ItemDetails />
            </ProtectedRoute> } 
        />
        <Route
          path="/create"
          element={
              <ProtectedRoute user={user}>
                  <ItemDetails />
              </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App
