import { useState } from "react";

import Sidebar from "../../components/Sidebar";
import Navbar from "../../components/Navbar";
import api from "../../services/api";


function Identity() {

  const [file, setFile] = useState(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);


  // Upload Identity Document
  const uploadIdentity = async (e) => {

    e.preventDefault();

    setMessage("");
    setError("");


    if (!file) {

      setError(
        "Please select an identity document"
      );

      return;
    }


    try {

      setLoading(true);


      const formData = new FormData();

      formData.append(
        "file",
        file
      );


      await api.post(
        "/documents/identity",
        formData,
        {
          headers: {
            "Content-Type":
              "multipart/form-data"
          }
        }
      );


      setMessage(
        "Identity document uploaded successfully"
      );

      setFile(null);


      // Clear file input

      e.target.reset();

    } catch (error) {

      console.log(error);

      setError(
        error.response?.data?.detail ||
        "Failed to upload identity document"
      );

    } finally {

      setLoading(false);

    }

  };


  return (

    <div className="app-layout">

      <Sidebar />


      <div className="main-area">

        <Navbar />


        <main className="dashboard">


          {/* Heading */}

          <div className="page-heading">

            <div>

              <h1>
                Identity Document
              </h1>

              <p>
                Upload your identity document
              </p>

            </div>

          </div>


          {/* Success */}

          {message && (

            <div className="success-box">
              {message}
            </div>

          )}


          {/* Error */}

          {error && (

            <div className="error-box">
              {error}
            </div>

          )}


          {/* Upload Form */}

          <div className="form-container">

            <h2>
              Upload Identity Document
            </h2>


            <form
              onSubmit={uploadIdentity}
            >

              <div>

                <label>
                  Select Document
                </label>

                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={(e) =>
                    setFile(
                      e.target.files[0]
                    )
                  }
                  required
                />

              </div>


              <button
                type="submit"
                className="primary-btn"
                disabled={loading}
              >

                {loading
                  ? "Uploading..."
                  : "Upload Document"}

              </button>

            </form>

          </div>


        </main>

      </div>

    </div>

  );
}


export default Identity;