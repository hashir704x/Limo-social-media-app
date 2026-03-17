"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { uploadFile } from "@/lib/image-kit-actions";
import { Camera, Image as ImageIcon, Loader2, MapPin, User, FileText, Check, X, Calendar, Mail } from "lucide-react";

export default function SelfProfile() {
  const { data: session, isPending: isSessionPending } = authClient.useSession();
  
  // Uploading states
  const [isUploadingProfile, setIsUploadingProfile] = useState(false);
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [isUpdatingDetails, setIsUpdatingDetails] = useState(false);

  // Edit states
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    location: ""
  });

  if (isSessionPending) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!session) return null; // Should be handled by proxy

  const user = session.user;

  const startEditing = () => {
    setFormData({
      name: user.name || "",
      bio: user.bio || "",
      location: user.location || ""
    });
    setEditMode(true);
  };

  const handleUpdateDetails = async () => {
    setIsUpdatingDetails(true);
    try {
      await authClient.updateUser({
        name: formData.name,
        bio: formData.bio,
        location: formData.location
      });
      setEditMode(false);
    } catch (error) {
      console.error("Update failed:", error);
      alert("Failed to update profile details.");
    } finally {
      setIsUpdatingDetails(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: "profile" | "cover") => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (type === "profile") setIsUploadingProfile(true);
    else setIsUploadingCover(true);

    try {
      const data = new FormData();
      data.append("image", file);

      const imageUrl = await uploadFile(data, type);

      await authClient.updateUser({
        [type === "profile" ? "image" : "coverImage"]: imageUrl,
      });
    } catch (error) {
      console.error("Upload failed:", error);
      alert("Failed to upload image.");
    } finally {
      if (type === "profile") setIsUploadingProfile(false);
      else setIsUploadingCover(false);
    }
  };

  const joinDate = new Date(user.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="max-w-4xl mx-auto bg-white min-h-screen">
      {/* Cover Image Section */}
      <div className="relative h-64 w-full bg-gray-100 overflow-hidden">
        {user.coverImage ? (
          <img src={user.coverImage} alt="Cover" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <ImageIcon className="w-12 h-12" />
          </div>
        )}
        
        <label className="absolute bottom-4 right-4 p-2 bg-black/40 hover:bg-black/60 rounded-lg cursor-pointer transition-colors text-white flex items-center gap-2 text-sm backdrop-blur-sm">
          {isUploadingCover ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
          <span>Change Cover</span>
          <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, "cover")} disabled={isUploadingCover} />
        </label>
      </div>

      <div className="px-8 pb-12">
        {/* Profile Image Section */}
        <div className="relative -mt-20 mb-6 inline-block">
          <div className="h-40 w-40 rounded-3xl border-[6px] border-white bg-gray-50 overflow-hidden shadow-sm">
            {user.image ? (
              <img src={user.image} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-indigo-300">
                <User className="w-16 h-16" />
              </div>
            )}
          </div>

          <label className="absolute -bottom-2 -right-2 p-3 bg-indigo-600 hover:bg-indigo-700 rounded-2xl cursor-pointer transition-all text-white shadow-lg border-4 border-white">
            {isUploadingProfile ? <Loader2 className="w-5 h-5 animate-spin" /> : <Camera className="w-5 h-5" />}
            <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, "profile")} disabled={isUploadingProfile} />
          </label>
        </div>

        {/* User Info / Edit Form */}
        <div className="flex flex-col gap-6">
          {!editMode ? (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h1 className="text-3xl font-bold text-gray-900">{user.name}</h1>
                  <div className="flex items-center gap-2 text-gray-500">
                    <Mail className="w-4 h-4" />
                    <span className="font-medium">{user.email}</span>
                  </div>
                </div>
                <button 
                  onClick={startEditing}
                  className="px-6 py-2.5 bg-gray-900 text-white rounded-xl font-semibold hover:bg-gray-800 transition-colors shadow-sm self-start"
                >
                  Edit Profile
                </button>
              </div>

              <div className="flex flex-wrap gap-4 text-gray-600">
                {user.location && (
                  <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
                    <MapPin className="w-4 h-4 text-indigo-500" />
                    <span className="text-sm font-medium">{user.location}</span>
                  </div>
                )}
                <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-1.5 rounded-full border border-gray-100">
                  <Calendar className="w-4 h-4 text-indigo-500" />
                  <span className="text-sm font-medium text-nowrap">Joined {joinDate}</span>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest">About</h3>
                {user.bio ? (
                  <p className="text-gray-700 text-lg leading-relaxed max-w-2xl">{user.bio}</p>
                ) : (
                  <p className="text-gray-400 italic">No bio added yet.</p>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6 max-w-2xl animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-gray-900"
                      placeholder="Your name"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">Location</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all text-gray-900"
                      placeholder="e.g. New York, USA"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">Bio</label>
                  <div className="relative">
                    <FileText className="absolute left-4 top-4 w-4 h-4 text-gray-400" />
                    <textarea
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      rows={4}
                      className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none text-gray-900"
                      placeholder="Tell the world about yourself..."
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={handleUpdateDetails}
                  disabled={isUpdatingDetails}
                  className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white py-3 rounded-2xl font-bold shadow-lg shadow-indigo-200 transition-all"
                >
                  {isUpdatingDetails ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                  Save Changes
                </button>
                <button
                  onClick={() => setEditMode(false)}
                  disabled={isUpdatingDetails}
                  className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-2xl font-bold transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
