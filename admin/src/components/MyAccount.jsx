import React, { useState, useEffect } from "react";
import axios from "axios";
import { User, Camera, Save, X } from "lucide-react";
const apiUrl = import.meta.env.VITE_API_URL;
const MyAccount = () => {
  const [admin, setAdmin] = useState(null);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("admin"));
    setAdmin(stored || null);
  }, []);



  const handleLogout = () => {
    localStorage.removeItem("admin");
    setAdmin(null);
  };

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "", // Only sent if changed
  });
  const [previewImage, setPreviewImage] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);

  useEffect(() => {
    if (admin) {
      setFormData({
        name: admin.name || "",
        email: admin.email || "",
        phone: admin.phone || "",
        password: "",
      });
    }
  }, [admin]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  const handleUpdate = async () => {
    try {
      const updateData = new FormData();
      updateData.append("name", formData.name);
      updateData.append("email", formData.email);
      updateData.append("phone", formData.phone);
      if (formData.password) {
        updateData.append("password", formData.password);
      }
      if (avatarFile) {
        updateData.append("avatar", avatarFile);
      }

      const res = await axios.put(`${apiUrl}/api/adminAuth/update/${admin.id || admin._id}`, updateData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const updatedAdmin = { ...admin, ...res.data.admin };
      localStorage.setItem("admin", JSON.stringify(updatedAdmin));
      setAdmin(updatedAdmin);
      setIsEditing(false);
      alert("Profile updated successfully!");
    } catch (err) {
      console.error("Update failed:", err);
      alert("Failed to update profile.");
    }
  };


  if (!admin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white shadow-xl rounded-2xl p-10 text-center">
          <h2 className="text-2xl font-bold text-gray-700 mb-3">No Account Found</h2>
          <p className="text-gray-500 mb-3">Please login first.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <div className="bg-white shadow-2xl rounded-3xl w-full max-w-lg p-10 flex flex-col items-center text-center relative overflow-hidden">

        <div className="absolute -top-10 -right-10 w-40 h-40 bg-green-100 rounded-full opacity-40 blur-2xl"></div>

        {/* Avatar */}
        <div className="relative group">
          <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-green-600 shadow-md mb-5">
            {previewImage || admin.avatar ? (
              <img
                src={
                  previewImage ||
                  (admin.avatar.startsWith("http")
                    ? admin.avatar
                    : `${apiUrl}${admin.avatar}`)
                }
                alt={admin.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-green-50">
                <User className="text-green-600" size={40} />
              </div>
            )}
          </div>

          {isEditing && (
            <label className="absolute bottom-6 right-0 bg-green-600 text-white p-2 rounded-full cursor-pointer shadow-lg hover:bg-green-700 transition">
              <Camera size={18} />
              <input type="file" hidden accept="image/*" onChange={handleFileChange} />
            </label>
          )}
        </div>

        {isEditing ? (
          <div className="w-full space-y-4">
            <input
              type="text"
              placeholder="Name"
              className="w-full border p-2 rounded-lg"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <input
              type="email"
              placeholder="Email"
              className="w-full border p-2 rounded-lg"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
            <input
              type="text"
              placeholder="Phone"
              className="w-full border p-2 rounded-lg"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
            <input
              type="password"
              placeholder="New Password (leave blank to keep)"
              className="w-full border p-2 rounded-lg"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />

            <div className="flex gap-2 justify-center mt-4">
              <button
                onClick={handleUpdate}
                className="px-6 py-2 bg-green-600 text-white rounded-lg flex items-center gap-2 hover:bg-green-700"
              >
                <Save size={18} /> Save
              </button>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setPreviewImage(null);
                  setAvatarFile(null);
                }}
                className="px-6 py-2 bg-gray-500 text-white rounded-lg flex items-center gap-2 hover:bg-gray-600"
              >
                <X size={18} /> Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <h2 className="text-2xl font-semibold text-gray-800">{admin.name}</h2>
            <p className="text-gray-500">{admin.email}</p>
            {admin.phone && <p className="text-gray-500">{admin.phone}</p>}

            <div className="mt-4 px-4 py-1 bg-green-100 text-green-700 text-sm rounded-full capitalize">
              {admin.role}
            </div>

            <div className="flex gap-4 mt-6">
              <button
                onClick={() => setIsEditing(true)}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-full font-medium shadow-md hover:bg-blue-700 transition"
              >
                Edit Profile
              </button>
              <button
                onClick={handleLogout}
                className="px-6 py-2.5 bg-red-500 text-white rounded-full font-medium shadow-md hover:bg-red-700 transition"
              >
                Logout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MyAccount;
