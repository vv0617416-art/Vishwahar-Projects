import { useEffect, useState } from "react";

import Navbar from "../components/Navbar";
import api from "../services/api";

export default function AdminUsers() {

  const [users, setUsers] =
    useState([]);

  useEffect(() => {

    fetchUsers();

  }, []);

  const fetchUsers = async () => {

    try {

      const token =
        localStorage.getItem(
          "token"
        );

      const res = await api.get(
        "/admin/users",
        {
          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }
      );

      setUsers(
        res.data
      );

    } catch (err) {

      console.log(err);

    }

  };

  return (
    <div>

      <Navbar />

      <div className="p-8">

        <h1 className="text-3xl font-bold mb-6">
          All Users
        </h1>

        {
          users.length === 0 ? (

            <p>
              No Users Found
            </p>

          ) : (

            users.map(
              (user) => (

                <div
                  key={user.id}
                  className="border p-4 rounded mb-4"
                >

                  <p>
                    ID: {user.id}
                  </p>

                  <p>
                    Email: {user.email}
                  </p>

                  <p>
                    Role: {user.role}
                  </p>

                </div>

              )
            )

          )
        }

      </div>

    </div>
  );
}