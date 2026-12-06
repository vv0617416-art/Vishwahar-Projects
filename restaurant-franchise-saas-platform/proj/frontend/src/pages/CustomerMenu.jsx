import { useEffect, useState } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";

function CustomerMenu() {
  const [items, setItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchMenu();
    const saved = JSON.parse(localStorage.getItem("cart") || "[]");
    setCart(saved);
  }, []);

  const fetchMenu = async () => {
    try {
      const res = await API.get("/menu/item/all");
      setItems(res.data);
    } catch (err) {
      console.log(err);
      alert("Failed to load menu");
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (item) => {
    const existing = cart.find((c) => c.id === item.id);
    let updated;
    if (existing) {
      updated = cart.map((c) =>
        c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c
      );
    } else {
      updated = [...cart, { ...item, quantity: 1 }];
    }
    setCart(updated);
    localStorage.setItem("cart", JSON.stringify(updated));
  };

  const removeFromCart = (itemId) => {
    const existing = cart.find((c) => c.id === itemId);
    let updated;
    if (existing && existing.quantity > 1) {
      updated = cart.map((c) =>
        c.id === itemId ? { ...c, quantity: c.quantity - 1 } : c
      );
    } else {
      updated = cart.filter((c) => c.id !== itemId);
    }
    setCart(updated);
    localStorage.setItem("cart", JSON.stringify(updated));
  };

  const getQty = (itemId) => {
    const found = cart.find((c) => c.id === itemId);
    return found ? found.quantity : 0;
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = () => {
    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }
    if (!token) {
      alert("Please login to place an order");
      navigate("/");
      return;
    }
    // Cart is already saved in localStorage — go to checkout
    navigate("/checkout");
  };

  return (
    <>
      <Navbar />
      <div className="bg-gray-50 min-h-screen">
        <div className="max-w-6xl mx-auto p-8">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-800">🍽️ Restaurant Menu</h1>
            <button
              onClick={() => navigate("/my-orders")}
              className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              My Orders
            </button>
          </div>

          <div className="flex gap-8">
            {/* Menu Items */}
            <div className="flex-1">
              {loading ? (
                <p className="text-gray-500">Loading menu...</p>
              ) : items.length === 0 ? (
                <p className="text-gray-500">No menu items available.</p>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  {items.map((item) => (
                    <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                      {item.image_url && (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="w-full h-40 object-cover rounded-lg mb-3"
                        />
                      )}
                      <h2 className="font-bold text-lg text-gray-800">{item.name}</h2>
                      <p className="text-gray-500 text-sm mt-1">{item.description}</p>
                      <div className="flex justify-between items-center mt-4">
                        <span className="font-bold text-green-600 text-lg">₹{item.price}</span>
                        {item.is_available ? (
                          <div className="flex items-center gap-2">
                            {getQty(item.id) > 0 ? (
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => removeFromCart(item.id)}
                                  className="w-8 h-8 bg-red-100 text-red-600 rounded-full font-bold hover:bg-red-200"
                                >
                                  −
                                </button>
                                <span className="font-bold">{getQty(item.id)}</span>
                                <button
                                  onClick={() => addToCart(item)}
                                  className="w-8 h-8 bg-green-100 text-green-600 rounded-full font-bold hover:bg-green-200"
                                >
                                  +
                                </button>
                              </div>
                            ) : (
                              <button
                                onClick={() => addToCart(item)}
                                className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-green-700 transition"
                              >
                                Add to Cart
                              </button>
                            )}
                          </div>
                        ) : (
                          <span className="text-red-500 text-sm">Unavailable</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Cart Sidebar */}
            <div className="w-72">
              <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sticky top-8">
                <h2 className="text-xl font-bold text-gray-800 mb-4">🛒 Cart</h2>
                {cart.length === 0 ? (
                  <p className="text-gray-400 text-sm">Your cart is empty</p>
                ) : (
                  <>
                    <div className="space-y-3 mb-4">
                      {cart.map((item) => (
                        <div key={item.id} className="flex justify-between items-center text-sm">
                          <div>
                            <p className="font-medium">{item.name}</p>
                            <p className="text-gray-500">x{item.quantity}</p>
                          </div>
                          <p className="font-bold text-green-600">
                            ₹{(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>
                    <hr className="my-3" />
                    <div className="flex justify-between font-bold text-lg mb-4">
                      <span>Total</span>
                      <span className="text-green-600">₹{total.toFixed(2)}</span>
                    </div>
                    <button
                      onClick={handleCheckout}
                      className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition"
                    >
                      Proceed to Pay →
                    </button>
                    <button
                      onClick={() => {
                        localStorage.removeItem("cart");
                        setCart([]);
                      }}
                      className="w-full mt-2 text-red-500 text-sm hover:underline"
                    >
                      Clear Cart
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default CustomerMenu;
