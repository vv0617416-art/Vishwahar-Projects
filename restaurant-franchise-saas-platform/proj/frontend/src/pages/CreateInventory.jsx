import { useState } from "react";
import API from "../api/axios";

function CreateInventory() {

  const [branchId, setBranchId] = useState("");
  const [itemName, setItemName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [minimumStock, setMinimumStock] = useState("");

  const createInventory = async (e) => {

    e.preventDefault();

    try {

      const token =
        localStorage.getItem("token");

      const data = {
        branch_id: Number(branchId),
        item_name: itemName,
        quantity: Number(quantity),
        minimum_stock: Number(minimumStock)
      };

      await API.post(
        "/inventory/create",
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert(
        "Inventory Created Successfully"
      );

      window.location.href =
        "/inventory";

    } catch (err) {

      console.log(err);

      alert(
        "Inventory Creation Failed"
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center">

      <div className="bg-white p-8 rounded shadow w-[500px]">

        <h1 className="text-3xl font-bold mb-6">
          Create Inventory
        </h1>

        <form onSubmit={createInventory}>

          <input
            type="number"
            placeholder="Branch ID"
            value={branchId}
            onChange={(e) =>
              setBranchId(e.target.value)
            }
            className="w-full border p-3 rounded mb-4"
            required
          />

          <input
            type="text"
            placeholder="Item Name"
            value={itemName}
            onChange={(e) =>
              setItemName(e.target.value)
            }
            className="w-full border p-3 rounded mb-4"
            required
          />

          <input
            type="number"
            placeholder="Quantity"
            value={quantity}
            onChange={(e) =>
              setQuantity(e.target.value)
            }
            className="w-full border p-3 rounded mb-4"
            required
          />

          <input
            type="number"
            placeholder="Minimum Stock"
            value={minimumStock}
            onChange={(e) =>
              setMinimumStock(e.target.value)
            }
            className="w-full border p-3 rounded mb-4"
            required
          />

          <button
            type="submit"
            className="w-full bg-orange-600 text-white py-3 rounded"
          >
            Create Inventory
          </button>

        </form>

      </div>

    </div>
  );
}

export default CreateInventory;