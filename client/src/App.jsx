// Nicholas Kulju

import useCurrentUser from "./hooks/useCurrentUser";
import SignUpForm from './components/SignUpForm'
import { useState, useEffect } from 'react'
import Header from "./components/Header"
import About from "./components/About"
import Footer from './components/Footer'
import Navigation from './components/Navigation'
import ItemCard from './components/ItemCard'
import './App.css'
import { Link, Route, Routes, BrowserRouter } from 'react-router-dom'
import {  } from "react-router-dom";

import { API_URL, API_ITEMS, AUTH_URL } from './config';
import ItemDetails from "./components/ItemDetails";

const Home = ({ user, setUser }) => {
  const [total, setTotal] = useState(0)
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [enchantments, setEnchantments] = useState([])
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const [registering, setRegister] = useState(false)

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

  function handleAddEnchant(price) {
    setTotal((total) => total + price);
  }

  function handleAddToCart(itemId) {
    const item = items.find(item => item._id === itemId);

    if (!item) return;

    setCart(prev => [...prev, item]);
}

  // Adds a item to the catalogue
  // function handleAddItem(newItem) {
  //   fetch(API_ITEMS, {
  //     method: 'POST',
  //     headers: { 'Content-Type': 'application/json' },
  //     body: JSON.stringify(newItem),
  //     credentials: 'include'
  //   })
  //   .then(res => {
  //     if (!res.ok) throw new Error('Could not save the item');
  //     return res.json();
  //   })
  //   .then(created => setItems(prev => [...prev, created]))
  //   .catch(err => setError(err.message));
  // }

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

  async function handleLogout() {
    await fetch(`${AUTH_URL}/logout`, {
      method: "POST",
      credentials: "include",
    });
    setUser(null);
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
                    category={item.category}
                    currentEnchants={item.enchantments}
                    possibleEnchantments={[]}
                    imageFile={item.imageFile}
                    mode="shop"
                    onAddToCart={handleAddToCart}
                />
              ))
          )}
      </div>
      <Link to="/create">Create Item</Link>
      <header className='cart'>Cart total:{total}g</header>
      <div className='cart'>
            {/* Will change the initial item display to have just item offerings
             with only the option to add them to the cart.
             Will make the cart then use the item cards with the enchantment 
             dropdowns and have them update when clicking the add enchantment button. */}
          <div className="item-grid">
            {cart.map((item, index) => (
                <ItemCard
                    key={`${item._id}-${index}`}
                    id={item._id}
                    name={item.name}
                    category={item.category}
                    currentEnchants={item.enchantments}
                    possibleEnchantments={enchantments.filter(enchant =>
                        enchant.category.some(category =>
                            (category._id || category).toString() ===
                            (item.category._id || item.category).toString()
                        )
                    )}
                    imageFile={item.imageFile}
                    mode="cart"
                    onAddEnchant={handleAddEnchant}
                />
            ))}
          </div>
      </div>
      <About/>
      <Footer/>
    </>
  )
}

function App() {
  const { user, setUser, loading: authLoading } = useCurrentUser();

  if (authLoading) {
      return <p>Loading user...</p>;
  }

  return (
    <BrowserRouter>
      <Navigation/>
      <Header username={user?.username}/>
      <Routes>
        <Route path="/" element={
                          user
                            ? <Home user={user} setUser={setUser} />
                            : <SignUpForm onAuthSuccess={setUser} />
                        } 
        />
        <Route path="/register" element={ <SignUpForm/> } />
        <Route path="/:id" element={ <ItemDetails/> } />
        <Route path="/create" element={<ItemDetails />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
