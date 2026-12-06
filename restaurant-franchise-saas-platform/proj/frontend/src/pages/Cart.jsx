import { useEffect, useState } from "react";

function Cart() {

  const [cart, setCart] = useState([]);

  useEffect(() => {

    const savedCart =
      JSON.parse(
        localStorage.getItem("cart")
      ) || [];

    setCart(savedCart);

  }, []);

  const removeItem = (index) => {

    const updatedCart = [...cart];

    updatedCart.splice(index, 1);

    setCart(updatedCart);

    localStorage.setItem(
      "cart",
      JSON.stringify(updatedCart)
    );
  };

  const clearCart = () => {

    localStorage.removeItem("cart");

    setCart([]);
  };

  const total = cart.reduce(
    (sum, item) =>
      sum + (item.price * item.quantity),
    0
  );

  return (
    <div className="p-10 bg-gray-100 min-h-screen">

      <h1 className="text-3xl font-bold mb-8">
        Shopping Cart
      </h1>

      {cart.length === 0 ? (

        <div className="bg-white p-5 rounded shadow">
          Cart is Empty
        </div>

      ) : (

        <>
          <div className="space-y-4">

            {cart.map((item, index) => (

              <div
                key={index}
                className="bg-white p-4 rounded shadow flex justify-between items-center"
              >

                <div>

                  <h2 className="font-bold">
                    {item.name}
                  </h2>

                  <p>
                    {item.description}
                  </p>

                  <p>
                    ₹{item.price}
                  </p>

                </div>

                <button
                  onClick={() =>
                    removeItem(index)
                  }
                  className="bg-red-600 text-white px-4 py-2 rounded"
                >
                  Remove
                </button>

              </div>

            ))}

          </div>

          <div className="mt-8 bg-white p-5 rounded shadow">

            <h2 className="text-2xl font-bold">
              Total: ₹{total}
            </h2>

            <div className="mt-4 flex gap-4">

              <button
                onClick={clearCart}
                className="bg-red-600 text-white px-5 py-2 rounded"
              >
                Clear Cart
              </button>

              <button
                onClick={() =>
                  window.location.href =
                  "/checkout"
                }
                className="bg-green-600 text-white px-5 py-2 rounded"
              >
                Checkout
              </button>

            </div>

          </div>
        </>

      )}

    </div>
  );
}

export default Cart;