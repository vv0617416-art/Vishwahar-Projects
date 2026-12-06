import { useState } from "react";
import API from "../api/axios";

function CreateBranch() {

  const [branchName, setBranchName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");

  const createBranch = async (e) => {

    e.preventDefault();

    try {

      const token =
        localStorage.getItem("token");

      const data = {
        branch_name: branchName,
        address: address,
        phone: phone
      };

      await API.post(
        "/branch/create",
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      alert(
        "Branch Created Successfully"
      );

      window.location.href =
        "/branches";

    } catch (err) {

      console.log(err);

      alert(
        "Branch Creation Failed"
      );
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center items-center">

      <div className="bg-white p-8 rounded shadow w-[500px]">

        <h1 className="text-3xl font-bold mb-6">
          Create Branch
        </h1>

        <form onSubmit={createBranch}>

          <input
            type="text"
            placeholder="Branch Name"
            value={branchName}
            onChange={(e) =>
              setBranchName(
                e.target.value
              )
            }
            className="w-full border p-3 rounded mb-4"
            required
          />

          <input
            type="text"
            placeholder="Address"
            value={address}
            onChange={(e) =>
              setAddress(
                e.target.value
              )
            }
            className="w-full border p-3 rounded mb-4"
            required
          />

          <input
            type="text"
            placeholder="Phone"
            value={phone}
            onChange={(e) =>
              setPhone(
                e.target.value
              )
            }
            className="w-full border p-3 rounded mb-4"
            required
          />

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-3 rounded"
          >
            Create Branch
          </button>

        </form>

      </div>

    </div>
  );
}

export default CreateBranch;