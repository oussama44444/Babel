"use client"

import { useState, useEffect } from "react"
import { useAdmin } from "../../contexts/AdminContext"

const ParametresPage = () => {
  const { updateProfile, resetPassword, fetchAdminProfile } = useAdmin()
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    date_of_birth: "",
    phonenumber: "",
    country: "",
    street: "",
    email: "",
    password: "",
    confirmPassword: "",
  })
  const [image, setImage] = useState(null)
  const [imageUrl, setImageUrl] = useState(null)
  const [initialProfile, setInitialProfile] = useState(null)

  useEffect(() => {
    async function fetchProfile() {
      try {
        const data = await fetchAdminProfile()
        if (data) {
          const profileData = {
            firstName: data.name ? data.name.split(" ")[0] : "",
            lastName: data.name ? data.name.split(" ").slice(1).join(" ") : "",
            date_of_birth: data.date_of_birth ? data.date_of_birth.slice(0, 10) : "",
            phonenumber: data.phonenumber || "",
            country: data.address?.country || data.country || "",
            street: data.address?.street || data.street || "",
            email: data.email || "",
            password: "",
            confirmPassword: "",
          }
          setForm(profileData)
          setInitialProfile(profileData)
          if (data.image) {
            setImageUrl(data.image.startsWith("http") ? data.image : `${data.image}`)
          }
        }
      } catch (err) {
        // Optionally handle error
      }
    }
    fetchProfile()
  }, [])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setImage(e.target.files[0])
      setImageUrl(URL.createObjectURL(e.target.files[0]))
    }
  }

  const handleUpdate = async () => {
    setLoading(true)
    setError(null)
    setSuccess(null)
    try {
      const formData = new FormData()
      formData.append("name", `${form.firstName} ${form.lastName}`.trim())
      formData.append("date_of_birth", form.date_of_birth)
      formData.append("phonenumber", form.phonenumber)
      formData.append("country", form.country)
      formData.append("street", form.street)
      formData.append("email", form.email)
      if (image) {
        formData.append("image", image)
      }

      if (form.password || form.confirmPassword) {
        if (form.password !== form.confirmPassword) {
          setError("Les mots de passe ne correspondent pas.")
          setLoading(false)
          return
        }
        if (form.password.length < 6 || form.confirmPassword.length < 6) {
          setError("Le mot de passe doit contenir au moins 6 caractères.")
          setLoading(false)
          return
        }
        await resetPassword(form.email, form.password)
        const result = await updateProfile(formData, true)
        if (result && result.admin && result.admin.image) {
          setImageUrl(result.admin.image.startsWith("http") ? result.admin.image : `${result.admin.image}`)
        }
        setSuccess("Mot de passe et profil mis à jour avec succès.")
      } else {
        const result = await updateProfile(formData, true)
        if (result && result.admin && result.admin.image) {
          setImageUrl(result.admin.image.startsWith("http") ? result.admin.image : `${result.admin.image}`)
        }
        setSuccess("Profil mis à jour avec succès.")
      }
    } catch (err) {
      setError("Erreur lors de la mise à jour du profil.")
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async () => {
    if (initialProfile) {
      setForm(initialProfile)
      setError(null)
      setSuccess(null)
      try {
        await updateProfile({
          name: `${initialProfile.firstName} ${initialProfile.lastName}`.trim(),
          date_of_birth: initialProfile.date_of_birth,
          phonenumber: initialProfile.phonenumber,
          country: initialProfile.country,
          street: initialProfile.street,
          email: initialProfile.email,
        })
        setSuccess("Profil réinitialisé avec succès.")
      } catch (err) {
        setError("Erreur lors de la réinitialisation du profil.")
      }
    } else {
      setError(null)
      setSuccess(null)
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 rounded-xl max-w-4xl mx-auto">
      <h2 className="text-xl sm:text-2xl font-bold mb-6">Modifier le profil</h2>

      <div className="bg-white rounded-lg p-4 sm:p-6 mb-6 shadow">
        <h3 className="text-lg font-semibold mb-4">Informations de base</h3>
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          {/* Photo upload section */}
          <div className="flex flex-col items-center justify-center lg:items-start">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 sm:p-6 bg-gray-50 text-center w-full max-w-xs lg:w-56">
              <div className="flex justify-center items-center mb-2">
                {imageUrl || (initialProfile && initialProfile.image) ? (
                  <img
                    src={imageUrl || (initialProfile && initialProfile.image) || null}
                    alt="Photo de profil"
                    className="rounded-full w-20 h-20 sm:w-24 sm:h-24 object-cover"
                  />
                ) : (
                  <span className="text-2xl sm:text-3xl text-cyan-500 mb-2 block">📷</span>
                )}
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="mb-2"
                style={{ display: "none" }}
                ref={(ref) => (window._adminPhotoInput = ref)}
              />
              <p className="text-sm">
                <span
                  className="text-cyan-600 font-semibold cursor-pointer"
                  onClick={() => window._adminPhotoInput && window._adminPhotoInput.click()}
                >
                  Cliquez ici
                </span>{" "}
                pour télécharger votre photo.
              </p>
              <span className="text-xs text-gray-400">Format pris en charge : JPG, PNG (10 Mo chacun)</span>
            </div>
          </div>

          {/* Form fields */}
          <div className="flex-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <input
                type="text"
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                placeholder="Prénom"
                className="p-2 sm:p-3 border border-gray-300 rounded bg-gray-100 w-full text-sm"
              />
              <input
                type="text"
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                placeholder="Nom"
                className="p-2 sm:p-3 border border-gray-300 rounded bg-gray-100 w-full text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                type="date"
                name="date_of_birth"
                value={form.date_of_birth}
                onChange={handleChange}
                className="p-2 sm:p-3 border border-gray-300 rounded bg-gray-100 w-full text-sm"
              />
              <div></div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mt-6">
          <button
            className="bg-cyan-500 text-white px-6 py-2 sm:py-3 rounded font-semibold text-sm hover:bg-cyan-600 transition-colors"
            onClick={handleUpdate}
            disabled={loading}
          >
            Mettre à jour le profil
          </button>
          <button
            className="bg-white text-cyan-500 border border-cyan-500 px-6 py-2 sm:py-3 rounded font-semibold text-sm hover:bg-cyan-50 transition-colors"
            onClick={handleReset}
          >
            Réinitialiser
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg p-4 sm:p-6 shadow">
        <h3 className="text-lg font-semibold mb-4">Contact et informations de sécurité</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          <input
            type="text"
            name="phonenumber"
            value={form.phonenumber}
            onChange={handleChange}
            placeholder="Veuillez entrer votre numéro de téléphone"
            className="p-2 sm:p-3 border border-gray-300 rounded bg-gray-100 text-sm"
          />
          <input
            type="text"
            name="country"
            value={form.country}
            onChange={handleChange}
            placeholder="Veuillez entrer votre pays"
            className="p-2 sm:p-3 border border-gray-300 rounded bg-gray-100 text-sm"
          />
          <input
            type="text"
            name="street"
            value={form.street}
            onChange={handleChange}
            placeholder="Veuillez entrer votre adresse"
            className="p-2 sm:p-3 border border-gray-300 rounded bg-gray-100 text-sm"
          />
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Veuillez entrer votre email"
            className="p-2 sm:p-3 border border-gray-300 rounded bg-gray-100 text-sm"
          />
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Veuillez entrer votre nouveau mot de passe"
            className="p-2 sm:p-3 border border-gray-300 rounded bg-gray-100 text-sm"
          />
          <input
            type="password"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            placeholder="Veuillez confirmer votre nouveau mot de passe"
            className="p-2 sm:p-3 border border-gray-300 rounded bg-gray-100 text-sm"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            className="bg-cyan-500 text-white px-6 py-2 sm:py-3 rounded font-semibold text-sm hover:bg-cyan-600 transition-colors"
            onClick={handleUpdate}
            disabled={loading}
          >
            Mettre à jour le profil
          </button>
          <button
            className="bg-white text-cyan-500 border border-cyan-500 px-6 py-2 sm:py-3 rounded font-semibold text-sm hover:bg-cyan-50 transition-colors"
            onClick={handleReset}
          >
            Réinitialiser
          </button>
        </div>

        {error && <div className="text-red-500 mt-3 text-sm">{error}</div>}
        {success && <div className="text-green-500 mt-3 text-sm">{success}</div>}
      </div>
    </div>
  )
}

export default ParametresPage
