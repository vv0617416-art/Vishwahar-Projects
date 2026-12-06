import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import API from "../api/axios";
import Navbar from "../components/Navbar";

function Menu() {

  const {
    register,
    handleSubmit,
    reset
  } = useForm();

  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);

  const token = localStorage.getItem("token");

  const fetchCategories = async () => {

    try {

      const res = await API.get(
        "/menu/category/all"
      );

      setCategories(res.data);

    } catch (err) {

      console.log(err);

    }
  };

  const fetchItems = async () => {

    try {

      const res = await API.get(
        "/menu/item/all"
      );

      setItems(res.data);

    } catch (err) {

      console.log(err);

    }
  };

  useEffect(() => {

    fetchCategories();
    fetchItems();

  }, []);

  const createCategory = async (data) => {

    try {

      await API.post(
        "/menu/category/create",
        {
          branch_id: Number(data.branch_id),
          name: data.name
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Category Created");

      reset();

      fetchCategories();

    } catch (err) {

      console.log(err);

      alert("Category Creation Failed");

    }
  };

  const createMenuItem = async (data) => {

    try {

      await API.post(
        "/menu/item/create",
        {
          category_id: Number(data.category_id),
          name: data.item_name,
          description: data.description,
          price: Number(data.price),
          image_url: data.image_url
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert("Menu Item Created");

      reset();

      fetchItems();

    } catch (err) {

      console.log(err);

      alert("Menu Item Creation Failed");

    }
  };

  return (
    <>

      <Navbar />

      <div className="p-10 bg-gray-100 min-h-screen">

        <div className="flex justify-between items-center mb-8">

          <h1 className="text-3xl font-bold">
            Menu Management
          </h1>

          <button
            onClick={() =>
              window.location.href =
              "/create-menu-item"
            }
            className="bg-purple-600 text-white px-5 py-2 rounded"
          >
            Add Menu Item
          </button>

        </div>

        {/* Category Form */}

        <div className="bg-white p-5 rounded shadow mb-10">

          <h2 className="text-xl font-bold mb-4">
            Create Category
          </h2>

          <form
            onSubmit={handleSubmit(createCategory)}
            className="space-y-3"
          >

            <input
              {...register("branch_id")}
              placeholder="Branch ID"
              className="border p-2 w-full rounded"
            />

            <input
              {...register("name")}
              placeholder="Category Name"
              className="border p-2 w-full rounded"
            />

            <button
              className="bg-purple-600 text-white px-5 py-2 rounded"
            >
              Create Category
            </button>

          </form>

        </div>

        {/* Menu Item Form */}

        <div className="bg-white p-5 rounded shadow mb-10">

          <h2 className="text-xl font-bold mb-4">
            Create Menu Item
          </h2>

          <form
            onSubmit={handleSubmit(createMenuItem)}
            className="space-y-3"
          >

            <input
              {...register("category_id")}
              placeholder="Category ID"
              className="border p-2 w-full rounded"
            />

            <input
              {...register("item_name")}
              placeholder="Item Name"
              className="border p-2 w-full rounded"
            />

            <input
              {...register("description")}
              placeholder="Description"
              className="border p-2 w-full rounded"
            />

            <input
              {...register("price")}
              placeholder="Price"
              className="border p-2 w-full rounded"
            />

            <input
              {...register("image_url")}
              placeholder="Image URL"
              className="border p-2 w-full rounded"
            />

            <button
              className="bg-green-600 text-white px-5 py-2 rounded"
            >
              Create Menu Item
            </button>

          </form>

        </div>

        {/* Categories */}

        <h2 className="text-2xl font-bold mb-4">
          Categories
        </h2>

        <div className="grid grid-cols-3 gap-4 mb-10">

          {categories.map((cat) => (

            <div
              key={cat.id}
              className="bg-white p-4 rounded shadow"
            >

              <h3 className="font-bold">
                {cat.name}
              </h3>

              <p>
                Branch ID: {cat.branch_id}
              </p>

            </div>

          ))}

        </div>

        {/* Menu Items */}

        <h2 className="text-2xl font-bold mb-4">
          Menu Items
        </h2>

        <div className="grid grid-cols-3 gap-4">

          {items.map((item) => (

            <div
              key={item.id}
              className="bg-white p-4 rounded shadow"
            >

              <h3 className="font-bold">
                {item.name}
              </h3>

              <p>
                {item.description}
              </p>

              <p>
                ₹{item.price}
              </p>

              <p>
                Available:
                {" "}
                {item.is_available
                  ? "Yes"
                  : "No"}
              </p>

            </div>

          ))}

        </div>

      </div>

    </>
  );
}

export default Menu;