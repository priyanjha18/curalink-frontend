// MultiStepModalWithAutocomplete.js
import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { X, MapPin } from "lucide-react";
import { DISEASES } from "../util/disease";
import { useNavigate } from "react-router-dom";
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

export default function ResearchModal({ isOpen, onClose }) {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    university: "",
    graduation: "",
    researchGate: "",
    orcid: "",
    specialties: [],
    customConditions: [],
    location: "",
  });

  const [errors, setErrors] = useState({});
  const [conditionInput, setConditionInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  if (!isOpen) return null;

  // ---------------- Email check ----------------
  const checkEmail = async () => {
    try {
      const res = await fetch("https://curalink-backend-ydhc.onrender.com/user/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: formData.email }),
      });
      const data = await res.json();
      return data.exists;
    } catch (err) {
      console.log("Email check error:", err);
      return false;
    }
  };

  // ---------------- Validation ----------------
  const validateStep1 = async () => {
    const newErrors = {};
    if (!formData.fullName) newErrors.fullName = "Name is required";
    if (!formData.email) newErrors.email = "Email is required";
    if (!formData.password) newErrors.password = "Password is required";
    else if (formData.password.length < 8)
      newErrors.password = "Password must be 8+ characters";
    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "Passwords must match";

    if (formData.email) {
      const exists = await checkEmail();
      if (exists) newErrors.email = "Email already exists";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};
    if (!formData.university.trim()) newErrors.university = "University is required";
    if (!formData.graduation.trim()) newErrors.graduation = "Graduation is required";
    if (!formData.researchGate.trim()) newErrors.researchGate = "ResearchGate URL is required";
    if (!formData.orcid.trim()) newErrors.orcid = "ORCID number is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = async () => {
    if (step === 1) {
      const valid = await validateStep1();
      if (!valid) return;
    }
    if (step === 2) {
      const valid = validateStep2();
      if (!valid) return;
    }
    setStep((prev) => Math.min(prev + 1, 4));
  };

  const handleBack = () => setStep((prev) => Math.max(prev - 1, 1));

  const toggleSpecialty = (spec) => {
    setFormData((prev) => {
      const exists = prev.specialties.includes(spec);
      const updated = exists
        ? prev.specialties.filter((s) => s !== spec)
        : [...prev.specialties, spec];
      return { ...prev, specialties: updated };
    });
  };

  const addCondition = () => {
    if (
      conditionInput.trim() &&
      !formData.customConditions.includes(conditionInput.trim())
    ) {
      setFormData((prev) => ({
        ...prev,
        customConditions: [...prev.customConditions, conditionInput.trim()],
      }));
      setConditionInput("");
      setSuggestions([]);
    }
  };

  const removeCondition = (cond) => {
    setFormData((prev) => ({
      ...prev,
      customConditions: prev.customConditions.filter((c) => c !== cond),
    }));
  };

  const handleAutoLocation = () => {
    if (!navigator.geolocation) return notify("error","GPS not available");

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
        );
        const data = await res.json();
        const city =
          data?.address?.city ||
          data?.address?.town ||
          data?.address?.village ||
          data?.address?.state ||
          "Unknown";

        setFormData((prev) => ({ ...prev, location: city }));
      },
      () => notify("error","GPS Not working")
    );
  };

  const handleSubmit = async () => {
    try {
      const res = await fetch("https://curalink-backend-ydhc.onrender.com/user/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) return notify("error",data.message);
      navigate("/dashboard");
    } catch (err) {
      console.log(err);
      notify("error","Server not responding homie.");
    }
  };

  const progress = (step / 4) * 100;

  // ---------------- JSX ----------------
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <motion.div
        className="bg-white dark:bg-gray-800 rounded-3xl w-96 max-h-[80vh] overflow-y-auto p-10 relative shadow-2xl"
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
      >
        <button
          className="absolute top-3 right-3 text-gray-400 hover:text-red-600 dark:text-gray-300 dark:hover:text-red-100 transition-all"
          onClick={onClose}
        >
          <X />
        </button>

        <Progress value={progress} className="mb-8 rounded-full h-2" />

        {/* Step 1: Basic Info */}
        {step === 1 && (
          <div className="flex flex-col gap-6">
            <h2 className="text-2xl font-semibold">Step 1: Basic Info</h2>
            {["fullName", "email", "password", "confirmPassword"].map(
              (field) => {
                const isPassword = field.includes("password");
                const label =
                  field === "fullName"
                    ? "Full Name"
                    : field === "email"
                    ? "Email"
                    : field === "password"
                    ? "Password"
                    : "Confirm Password";
                return (
                  <div key={field}>
                    <Label className="text-gray-700 dark:text-gray-300">{label}</Label>
                    <Input
                      type={isPassword ? "password" : field === "email" ? "email" : "text"}
                      value={formData[field]}
                      onChange={(e) =>
                        setFormData({ ...formData, [field]: e.target.value })
                      }
                      className={`mt-1 rounded-xl border-2 ${
                        errors[field] ? "border-red-500" : "border-gray-300 dark:border-gray-700"
                      } focus:ring-2 focus:ring-indigo-500 shadow-md hover:shadow-lg transition-all`}
                    />
                    {errors[field] && (
                      <p className="text-red-500 text-sm mt-1">{errors[field]}</p>
                    )}
                  </div>
                );
              }
            )}
          </div>
        )}

        {/* Step 2: Education & Research */}
        {step === 2 && (
          <div className="flex flex-col gap-6">
            <h2 className="text-2xl font-semibold">Step 2: Education & Research</h2>

            <div>
              <Label>University</Label>
              <Input
                placeholder="Enter your university"
                value={formData.university}
                onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                className={`mt-1 rounded-xl border-2 ${
                  errors.university ? "border-red-500" : "border-gray-300 dark:border-gray-700"
                } focus:ring-2 focus:ring-indigo-500 shadow-md hover:shadow-lg transition-all`}
              />
              {errors.university && <p className="text-red-500 text-sm mt-1">{errors.university}</p>}
            </div>

            <div>
              <Label>Graduation</Label>
              <Input
                placeholder="Enter your graduation (e.g., MD, PhD)"
                value={formData.graduation}
                onChange={(e) => setFormData({ ...formData, graduation: e.target.value })}
                className={`mt-1 rounded-xl border-2 ${
                  errors.graduation ? "border-red-500" : "border-gray-300 dark:border-gray-700"
                } focus:ring-2 focus:ring-indigo-500 shadow-md hover:shadow-lg transition-all`}
              />
              {errors.graduation && <p className="text-red-500 text-sm mt-1">{errors.graduation}</p>}
            </div>

            <div>
              <Label>ResearchGate URL</Label>
              <Input
                placeholder="Enter your ResearchGate URL"
                value={formData.researchGate}
                onChange={(e) => setFormData({ ...formData, researchGate: e.target.value })}
                className={`mt-1 rounded-xl border-2 ${
                  errors.researchGate ? "border-red-500" : "border-gray-300 dark:border-gray-700"
                } focus:ring-2 focus:ring-indigo-500 shadow-md hover:shadow-lg transition-all`}
              />
              {errors.researchGate && <p className="text-red-500 text-sm mt-1">{errors.researchGate}</p>}
            </div>

            <div>
              <Label>ORCID Number</Label>
              <Input
                placeholder="Enter your ORCID number"
                value={formData.orcid}
                onChange={(e) => setFormData({ ...formData, orcid: e.target.value })}
                className={`mt-1 rounded-xl border-2 ${
                  errors.orcid ? "border-red-500" : "border-gray-300 dark:border-gray-700"
                } focus:ring-2 focus:ring-indigo-500 shadow-md hover:shadow-lg transition-all`}
              />
              {errors.orcid && <p className="text-red-500 text-sm mt-1">{errors.orcid}</p>}
            </div>
          </div>
        )}

        {/* Step 3: Health Interests & Conditions */}
        {step === 3 && (
          <div className="flex flex-col gap-6">
            <h2 className="text-2xl font-semibold">Step 3: Health Interests & Conditions</h2>

            {/* Specialties */}
            <div className="grid grid-cols-3 sm:grid-cols-3 gap-3">
              {SPECIALTIES.map((spec) => (
                <Button
                  key={spec.value}
                  variant={formData.specialties.includes(spec.value) ? "default" : "outline"}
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

            {/* Condition input */}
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
                <Button onClick={addCondition} className="px-6 shadow-md hover:shadow-lg">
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

              {/* Selected conditions */}
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.customConditions.map((cond) => (
                  <div
                    key={cond}
                    className="flex items-center gap-1 bg-indigo-50 dark:bg-indigo-800 text-indigo-700 dark:text-indigo-100 px-3 py-1 rounded-full shadow-md hover:shadow-lg transition-all"
                  >
                    {cond}
                    <X className="w-4 h-4 cursor-pointer" onClick={() => removeCondition(cond)} />
                  </div>
                ))}
              </div>
            </div>

            {/* Location */}
            <div className="flex flex-col gap-2 mt-4">
              <Label>Location</Label>
              <Input
                placeholder="Your city"
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                className="rounded-xl border-gray-300 dark:border-gray-700 focus:ring-2 focus:ring-indigo-500 shadow-md hover:shadow-lg transition-all"
              />
              <div className="flex justify-center mt-2">
                <Button onClick={handleAutoLocation} className="px-6 shadow-md hover:shadow-lg flex items-center gap-2">
                  <MapPin className="w-4 h-4" /> Choose location automatically
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Review */}
        {step === 4 && (
          <div className="flex flex-col gap-4">
            <h2 className="text-2xl font-semibold">Step 4: Review</h2>
            <div className="space-y-2 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl shadow-md">
              <p><strong>Name:</strong> {formData.fullName}</p>
              <p><strong>Email:</strong> {formData.email}</p>
              <p><strong>University:</strong> {formData.university}</p>
              <p><strong>Graduation:</strong> {formData.graduation}</p>
              <p><strong>ResearchGate:</strong> {formData.researchGate}</p>
              <p><strong>ORCID:</strong> {formData.orcid}</p>
              <p><strong>Specialties:</strong> {formData.specialties.join(", ")}</p>
              <p><strong>Conditions:</strong> {formData.customConditions.join(", ")}</p>
              <p><strong>Location:</strong> {formData.location}</p>
            </div>
            <Button onClick={handleSubmit} className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl shadow-md hover:shadow-lg transition-all">
              Confirm & Submit
            </Button>
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          {step > 1 && (
            <Button variant="outline" className="rounded-xl px-6 py-3" onClick={handleBack}>
              Back
            </Button>
          )}
          {step < 4 && (
            <Button className="ml-auto bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl shadow-md hover:shadow-lg transition-all" onClick={handleNext}>
              Next
            </Button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
