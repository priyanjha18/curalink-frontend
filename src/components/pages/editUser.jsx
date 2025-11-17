// pages/EditUser.jsx
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, MapPin } from "lucide-react";
import { DISEASES } from "../util/disease";
import { notify } from "../util/notify";

const SPECIALTIES = [
  { value: "Immunology", label: "Immune" },
  { value: "Cardiology", label: "Heart" },
  { value: "Neurology", label: "Brain" },
  { value: "Oncology", label: "Cancer" },
  { value: "Pediatrics", label: "Kids" },
  { value: "Psychiatry", label: "Mental Health" },
  { value: "Dermatology", label: "Skin" },
  { value: "Endocrinology", label: "Hormones" },
  { value: "Gastroenterology", label: "Digestive Health" },
  { value: "Orthopedics", label: "Bones & Joints" },
  { value: "Ophthalmology", label: "Eyes" },
  { value: "Pulmonology", label: "Lungs" },
];

export default function EditUser() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    location: "",
    specialties: [],
    customConditions: [],
    university: "",
    graduation: "",
    researchGate: "",
    orcid: "",
  });

  const [conditionInput, setConditionInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const getUser = async () => {
      try {
        const res = await fetch("https://curalink-backend-ydhc.onrender.com/user/info", {
          method: "GET",
          credentials: "include",
        });
        const data = await res.json();
        if (data.user) {
          setFormData({
            fullName: data.user.fullName || "",
            email: data.user.email || "",
            password: "",
            location: data.user.location || "",
            specialties: data.user.specialties || [],
            customConditions: data.user.customConditions || [],
            university: data.user.university || "",
            graduation: data.user.graduation || "",
            researchGate: data.user.researchGate || "",
            orcid: data.user.orcid || "",
          });
        }
      } catch (err) {
        console.error("Error fetching user info:", err);
      }
    };
    getUser();
  }, []);

  const toggleSpecialty = (value) => {
    setFormData((prev) => ({
      ...prev,
      specialties: prev.specialties.includes(value)
        ? prev.specialties.filter((s) => s !== value)
        : [...prev.specialties, value],
    }));
  };

  const addCondition = () => {
    if (!conditionInput.trim()) return;
    if (!formData.customConditions.includes(conditionInput.trim())) {
      setFormData((prev) => ({
        ...prev,
        customConditions: [...prev.customConditions, conditionInput.trim()],
      }));
    }
    setConditionInput("");
    setSuggestions([]);
  };

  const removeCondition = (cond) => {
    setFormData((prev) => ({
      ...prev,
      customConditions: prev.customConditions.filter((c) => c !== cond),
    }));
  };

  const handleAutoLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setFormData((prev) => ({
          ...prev,
          location: `${pos.coords.latitude},${pos.coords.longitude}`,
        }));
      });
    } else {
      notify("error", "Geolocation is not supported by your browser.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // ensure all fields are included in payload
      const payload = {
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password, // backend handles empty password
        location: formData.location,
        specialties: formData.specialties,
        customConditions: formData.customConditions,
        university: formData.university,
        graduation: formData.graduation,
        researchGate: formData.researchGate,
        orcid: formData.orcid,
      };

      const res = await fetch("https://curalink-backend-ydhc.onrender.com/user/update", {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok) {
        notify("success", "Profile updated successfully!");
        // clear password input after successful update
        setFormData((prev) => ({ ...prev, password: "" }));
      } else {
        notify("error", data.message || "Update failed");
      }
    } catch (err) {
      console.error("Error updating profile:", err);
      notify("error", "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50 dark:bg-neutral-900">
      <div className="max-w-3xl w-full bg-white dark:bg-neutral-800 shadow-2xl rounded-xl p-8 flex flex-col gap-6">
        <h1 className="text-3xl font-bold text-center">Edit Your Profile</h1>
        <p className="text-center text-gray-500 dark:text-gray-300 mb-4">
          Update your personal info, specialties, conditions, and health interests
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          {/* Name & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="pb-2">Full Name</Label>
              <Input
                name="fullName"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                placeholder="Full Name"
                required
              />
            </div>
            <div>
              <Label className="pb-2">Email</Label>
              <Input
                type="email"
                name="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                placeholder="Email"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <Label className="pb-2">Password</Label>
            <Input
              type="password"
              name="password"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              placeholder="New Password"
            />
            <p className="text-sm text-gray-500 mt-1">
              Leave blank to keep current password
            </p>
          </div>

          {/* Researcher Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="pb-2">University</Label>
              <Input
                value={formData.university}
                onChange={(e) =>
                  setFormData({ ...formData, university: e.target.value })
                }
                placeholder="Enter your university"
              />
            </div>
            <div>
              <Label className="pb-2">Graduation</Label>
              <Input
                value={formData.graduation}
                onChange={(e) =>
                  setFormData({ ...formData, graduation: e.target.value })
                }
                placeholder="Enter your graduation (e.g., MD, PhD)"
              />
            </div>
            <div>
              <Label className="pb-2">ResearchGate URL</Label>
              <Input
                value={formData.researchGate}
                onChange={(e) =>
                  setFormData({ ...formData, researchGate: e.target.value })
                }
                placeholder="Enter your ResearchGate URL"
              />
            </div>
            <div>
              <Label className="pb-2">ORCID</Label>
              <Input
                value={formData.orcid}
                onChange={(e) =>
                  setFormData({ ...formData, orcid: e.target.value })
                }
                placeholder="Enter your ORCID number"
              />
            </div>
          </div>

          {/* Specialties & Conditions */}
          <div className="flex flex-col gap-6">
            <h2 className="text-2xl font-semibold">Health Interests & Conditions</h2>

            {/* Specialties */}
            <div className="grid grid-cols-3 sm:grid-cols-3 gap-3">
              {SPECIALTIES.map((spec) => (
                <Button
                  key={spec.value}
                  variant={
                    formData.specialties.includes(spec.value)
                      ? "default"
                      : "outline"
                  }
                  className={`flex justify-center items-center whitespace-nowrap rounded-xl px-4 py-2 text-[71%] text-indigo-600 dark:text-indigo-400 transition-all ${
                    formData.specialties.includes(spec.value)
                      ? "bg-indigo-50 dark:bg-indigo-800 shadow-md hover:shadow-lg"
                      : "hover:shadow-md"
                  }`}
                  onClick={() => toggleSpecialty(spec.value)}
                >
                  {spec.label}
                </Button>
              ))}
            </div>

            {/* Conditions */}
            <div className="flex flex-col gap-2 relative">
              <Label>Choose condition of interest</Label>
              <div className="relative flex gap-2">
                <Input
                  placeholder="Add custom condition"
                  value={conditionInput}
                  onChange={(e) => {
                    const value = e.target.value;
                    setConditionInput(value);
                    if (!value.trim()) return setSuggestions([]);
                    const filtered = DISEASES.filter((d) =>
                      d.toLowerCase().startsWith(value.toLowerCase())
                    );
                    setSuggestions(filtered);
                  }}
                  className="flex-1 rounded-xl border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-indigo-500 shadow-md hover:shadow-lg transition-all"
                />
                <Button
                  type="button"
                  onClick={addCondition}
                  className="px-6 shadow-md hover:shadow-lg text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  Add
                </Button>

                {suggestions.length > 0 && (
                  <ul className="absolute z-50 mt-1 max-h-48 w-full overflow-y-auto bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-md">
                    {suggestions.map((disease) => (
                      <li
                        key={disease}
                        className="px-4 py-2 cursor-pointer hover:bg-indigo-50 dark:hover:bg-indigo-700"
                        onClick={() => {
                          setConditionInput(disease);
                          setSuggestions([]);
                        }}
                      >
                        {disease}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex flex-wrap gap-2 mt-2">
                {formData.customConditions.map((cond) => (
                  <div
                    key={cond}
                    className="flex items-center gap-1 bg-indigo-50 dark:bg-indigo-800 text-indigo-700 dark:text-indigo-100 px-3 py-1 rounded-full shadow-md hover:shadow-lg transition-all"
                  >
                    {cond}
                    <X
                      className="w-4 h-4 cursor-pointer"
                      onClick={() => removeCondition(cond)}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Location */}
            <div className="flex flex-col gap-2 mt-4">
              <Label>Location</Label>
              <Input
                placeholder="Your city or coordinates"
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                className="rounded-xl border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-indigo-500 shadow-md hover:shadow-lg transition-all"
              />
              <div className="flex justify-center mt-2">
                <Button
                  type="button"
                  onClick={handleAutoLocation}
                  className="px-6 shadow-md hover:shadow-lg flex items-center gap-2 text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  <MapPin className="w-4 h-4" /> Auto-detect location
                </Button>
              </div>
            </div>
          </div>

          <Button
            type="submit"
            className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white shadow-md hover:shadow-lg transition-all"
          >
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </div>
    </div>
  );
}
