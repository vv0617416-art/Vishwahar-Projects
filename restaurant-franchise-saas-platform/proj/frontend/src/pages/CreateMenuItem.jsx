import { useState } from "react";
import API from "../api/axios";

function CreateMenuItem() {

  const [categoryId, setCategoryId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  const createMenuItem = async (e) => {

    e.preventDefault();

    try {

      const token =
        localStorage.getItem("token");

      const data = {
        category_id: Number(categoryId),
        name: name,
        description: description,
        price: Number(price),
        image_url: imageUrl
      };

      await API.post(
        "/menu/item/create",
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert(
        "Menu Item Created Successfully"
      );

      window.location.href =
        "/menu";

    } catch (err) {

      console.log(err);

      alert(
        "Menu Item Creation Failed"
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center">

      <div className="bg-white p-8 rounded shadow w-[500px]">

        <h1 className="text-3xl font-bold mb-6">
          Create Menu Item
        </h1>

        <form onSubmit={createMenuItem}>

          <input
            type="number"
            placeholder="Category ID"
            value={categoryId}
            onChange={(e) =>
              setCategoryId(e.target.value)
            }
            className="w-full border p-3 rounded mb-4"
            required
          />

          <input
            type="text"
            placeholder="Item Name"
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
            className="w-full border p-3 rounded mb-4"
            required
          />

          <textarea
            placeholder="Description"
            value={description}
            onChange={(e) =>
              setDescription(e.target.value)
            }
            className="w-full border p-3 rounded mb-4"
          />

          <input
            type="number"
            placeholder="Price"
            value={price}
            onChange={(e) =>
              setPrice(e.target.value)
            }
            className="w-full border p-3 rounded mb-4"
            required
          />

          <input
            type="text"
            placeholder="Image URL"
            value={imageUrl}
            onChange={(e) =>
              setImageUrl(e.target.value)
            }
            className="w-full border p-3 rounded mb-4"
          />

          <button
            type="submit"
            className="w-full bg-purple-600 text-white py-3 rounded"
          >
            Create Menu Item
          </button>

        </form>

      </div>

    </div>
  );
}

export default CreateMenuItem;