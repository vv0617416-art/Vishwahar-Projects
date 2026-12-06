import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import API from "../api/axios";
import Navbar from "../components/Navbar";

function Inventory() {

  const {
    register,
    handleSubmit,
    reset
  } = useForm();

  const [inventory, setInventory] = useState([]);

  const token = localStorage.getItem("token");

  const fetchInventory = async () => {

    try {

      const res = await API.get(
        "/inventory/all",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setInventory(res.data);

    } catch (err) {

      console.log(err);

      alert("Failed to load inventory");

    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const createInventory = async (data) => {

    try {

      await API.post(
        "/inventory/create",
        {
          branch_id: Number(data.branch_id),
          item_name: data.item_name,
          quantity: Number(data.quantity),
          minimum_stock: Number(data.minimum_stock)
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Inventory Created");

      reset();

      fetchInventory();

    } catch (err) {

      console.log(err);

      alert("Inventory Creation Failed");

    }
  };

  return (
    <>

      <Navbar />

      <div className="p-10 bg-gray-100 min-h-screen">

        <div className="flex justify-between items-center mb-8">

          <h1 className="text-3xl font-bold">
            Inventory Management
          </h1>

          <button
            onClick={() =>
              window.location.href =
              "/create-inventory"
            }
            className="bg-orange-600 text-white px-5 py-2 rounded"
          >
            Add Inventory Page
          </button>

        </div>

        <div className="bg-white p-5 rounded shadow mb-8">

          <form
            onSubmit={handleSubmit(createInventory)}
            className="space-y-3"
          >

            <input
              {...register("branch_id")}
              placeholder="Branch ID"
              className="border p-2 w-full rounded"
            />

            <input
              {...register("item_name")}
              placeholder="Item Name"
              className="border p-2 w-full rounded"
            />

            <input
              {...register("quantity")}
              placeholder="Quantity"
              className="border p-2 w-full rounded"
            />

            <input
              {...register("minimum_stock")}
              placeholder="Minimum Stock"
              className="border p-2 w-full rounded"
            />

            <button
              className="bg-orange-600 text-white px-5 py-2 rounded"
            >
              Add Inventory
            </button>

          </form>

        </div>

        <div className="grid grid-cols-3 gap-4">

          {inventory.map((item) => (

            <div
              key={item.id}
              className="bg-white p-4 rounded shadow"
            >

              <h2 className="font-bold text-lg">
                {item.item_name}
              </h2>

              <p>
                Quantity:
                {" "}
                {item.quantity}
              </p>

              <p>
                Minimum Stock:
                {" "}
                {item.minimum_stock}
              </p>

              <p>
                Branch ID:
                {" "}
                {item.branch_id}
              </p>

              <div className="mt-3">

                {item.quantity <= item.minimum_stock ? (

                  <span className="bg-red-100 text-red-600 px-3 py-1 rounded">
                    Low Stock
                  </span>

                ) : (

                  <span className="bg-green-100 text-green-600 px-3 py-1 rounded">
                    In Stock
                  </span>

                )}

              </div>

            </div>

          ))}

        </div>

      </div>

    </>
  );
}

export default Inventory;