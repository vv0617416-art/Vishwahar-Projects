import { useState, useEffect } from "react";

import Navbar from "../components/Navbar";
import api from "../services/api";

export default function Documents() {

  const [caseId, setCaseId] =
    useState("");

  const [file, setFile] =
    useState(null);

  const [documents, setDocuments] =
    useState([]);

  const uploadDocument =
    async () => {

      try {

        const token =
          localStorage.getItem(
            "token"
          );

        const formData =
          new FormData();

        formData.append(
          "file",
          file
        );

        await api.post(
          `/documents/${caseId}`,
          formData,
          {
            headers: {
              Authorization:
                `Bearer ${token}`,
              "Content-Type":
                "multipart/form-data"
            }
          }
        );

        alert(
          "Document Uploaded"
        );

        getDocuments();

      } catch (err) {

        console.log(err);

        alert(
          "Upload Failed"
        );

      }

    };

  const getDocuments =
    async () => {

      try {

        const token =
          localStorage.getItem(
            "token"
          );

        const res =
          await api.get(
            `/documents/${caseId}`,
            {
              headers: {
                Authorization:
                  `Bearer ${token}`
              }
            }
          );

        setDocuments(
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
          Documents
        </h1>

        <input
          type="number"
          placeholder="Case ID"
          value={caseId}
          onChange={(e) =>
            setCaseId(
              e.target.value
            )
          }
          className="border p-2 block mb-4"
        />

        <input
          type="file"
          onChange={(e) =>
            setFile(
              e.target.files[0]
            )
          }
          className="mb-4"
        />

        <div className="flex gap-3">

          <button
            onClick={
              uploadDocument
            }
            className="bg-blue-600 text-white px-4 py-2 rounded"
          >
            Upload
          </button>

          <button
            onClick={
              getDocuments
            }
            className="bg-green-600 text-white px-4 py-2 rounded"
          >
            View Documents
          </button>

        </div>

        <div className="mt-6">

          {
            documents.length === 0 ? (

              <p>
                No Documents Found
              </p>

            ) : (

              documents.map(
                (doc) => (

                  <div
                    key={doc.id}
                    className="border p-4 mb-3 rounded flex justify-between items-center"
                  >

                    <div>

                      <p className="font-semibold">
                        {doc.file_name}
                      </p>

                    </div>

                    <a
                      href={doc.file_url}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-green-600 text-white px-4 py-2 rounded"
                    >
                      Download
                    </a>

                  </div>

                )
              )

            )
          }

        </div>

      </div>

    </div>
  );
}