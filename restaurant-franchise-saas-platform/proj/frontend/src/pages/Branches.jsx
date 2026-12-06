import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import API from "../api/axios";
import Navbar from "../components/Navbar";

function Branches() {

  const { register, handleSubmit, reset } = useForm();

  const [branches, setBranches] = useState([]);

  const token = localStorage.getItem("token");

  const fetchBranches = async () => {

    try {

      const res = await API.get(
        "/branch/all",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setBranches(res.data);

    } catch (err) {

      console.log(err);

      alert("Failed to load branches");
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  const onSubmit = async (data) => {

    try {

      await API.post(
        "/branch/create",
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      reset();

      fetchBranches();

      alert(
        "Branch Created Successfully"
      );

    } catch (err) {

      console.log(err);

      alert(
        "Branch Creation Failed"
      );
    }
  };

  return (
    <>

      <Navbar />

      <div className="p-10 bg-gray-100 min-h-screen">

        <div className="flex justify-between items-center mb-5">

          <h1 className="text-3xl font-bold">
            Branch Management
          </h1>

          <button
            onClick={() =>
              window.location.href =
              "/create-branch"
            }
            className="bg-green-600 text-white px-5 py-2 rounded"
          >
            Add Branch
          </button>

        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-3 mb-8 bg-white p-5 rounded shadow"
        >

          <input
            {...register("branch_name")}
            placeholder="Branch Name"
            className="border p-2 w-full rounded"
          />

          <input
            {...register("address")}
            placeholder="Address"
            className="border p-2 w-full rounded"
          />

          <input
            {...register("phone")}
            placeholder="Phone"
            className="border p-2 w-full rounded"
          />

          <button
            className="bg-blue-600 text-white px-5 py-2 rounded"
          >
            Create Branch
          </button>

        </form>

        <div className="grid grid-cols-3 gap-4">

          {branches.map((branch) => (

            <div
              key={branch.id}
              className="bg-white p-4 rounded shadow"
            >

              <h2 className="font-bold text-lg">
                {branch.branch_name}
              </h2>

              <p>
                {branch.address}
              </p>

              <p>
                {branch.phone}
              </p>

            </div>

          ))}

        </div>

      </div>

    </>
  );
}

export default Branches;