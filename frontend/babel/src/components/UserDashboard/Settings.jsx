import React, { useContext, useState } from "react";
import { UserContext } from '../../contexts/UserContext';

export default function Settings() {
  const { user, updateProfile,resetPassword } = useContext(UserContext);
  // Split name into firstName and lastName
  const initialFirstName = user?.name ? user.name.split(' ')[0] : '';
  const initialLastName = user?.name ? user.name.split(' ').slice(1).join(' ') : '';
  const [form, setForm] = useState({
    firstName: initialFirstName,
    lastName: initialLastName,
    phonenumber: user?.phonenumber || '',
    email: user?.email || '',
    address: {
      street: user?.address?.street || '',
      city: user?.address?.city || '',
      zipCode: user?.address?.zipCode || '',
    },
    password: '',
    confirmPassword: '',
    image: null
  });
  // Track selected image file name
  const [imageFileName, setImageFileName] = useState("");
  // Track current image URL from user object
  const currentImageUrl = user?.imageUrl || user?.image || "";
  // Track preview URL for newly selected image
  const [previewUrl, setPreviewUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (["street", "city", "zipCode"].includes(name)) {
      setForm({
        ...form,
        address: {
          ...form.address,
          [name]: value,
        },
      });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setForm({ ...form, image: e.target.files[0] });
      setImageFileName(e.target.files[0].name);
      setPreviewUrl(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleUpdate = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      // Only include fields that have values
      const enteredFields = {};
      Object.entries(form).forEach(([key, value]) => {
        if (key === "image" ? value : value !== "") {
          enteredFields[key] = value;
        }
      });

      // Combine name if firstName or lastName is entered
      if (form.firstName || form.lastName) {
        enteredFields.name = `${form.firstName} ${form.lastName}`.trim();
      }

      if (enteredFields.password) {
        if (enteredFields.password !== enteredFields.confirmPassword) {
          setError('كلمات المرور غير متطابقة');
          setLoading(false);
          return;
        }
        // Use resetPassword for password update
        const res = await resetPassword( user.email, enteredFields.password );
        if (res.code===200) {
          setSuccess('تم تحديث كلمة المرور بنجاح');
        }
      } else if (enteredFields.image) {
        const formData = new FormData();
        Object.entries(enteredFields).forEach(([key, value]) => {
          if (value !== null && value !== undefined) formData.append(key, value);
        });
        const res = await updateProfile(formData);
        if (res) {
          setImageFileName(enteredFields.image.name);
          setSuccess('تم تحديث الملف الشخصي بنجاح');
        }
      } else {
        const res = await updateProfile(enteredFields);
        if (res  ) {
          setSuccess('تم تحديث الملف الشخصي بنجاح');
        }
      }
    } catch (err) {
      setError('حدث خطأ أثناء تحديث الملف الشخصي أو كلمة المرور');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen p-4 sm:p-6 md:p-6" dir="rtl">
      {/* Profile Section */}
      <div className="bg-white shadow rounded-lg p-4 sm:p-6 md:p-6 max-w-6xl mx-auto">
        <h2 className="text-2xl sm:text-3xl font-bold text-blue-700 mb-4 sm:mb-6">الملف الشخصي</h2>
        <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">المعلومات الأساسية</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10 md:gap-20 items-start">
          {/* Right Column: Form Fields */}
          <div className="space-y-6">
            <div className="flex flex-row gap-4">
              <div className="w-1/2">
                <label className="block mb-1 font-medium">الاسم</label>
                <input
                  type="text"
                  name="firstName"
                  value={form.firstName}
                  onChange={handleChange}
                  placeholder="الرجاء إدخال الاسم"
                  className="w-full h-12 sm:h-14 p-2 sm:p-3 rounded-lg bg-gray-100 focus:outline-none"
                />
              </div>
              <div className="w-1/2">
                <label className="block mb-1 font-medium">اللقب</label>
                <input
                  type="text"
                  name="lastName"
                  value={form.lastName}
                  onChange={handleChange}
                  placeholder="الرجاء إدخال اللقب"
                  className="w-full h-12 sm:h-14 p-2 sm:p-3 rounded-lg bg-gray-100 focus:outline-none"
                />
              </div>
            </div>
            <div className="flex flex-row gap-4">
              <div className="w-1/2">
                <label className="block mb-1 font-medium">رقم الهاتف</label>
                <input
                  type="text"
                  name="phonenumber"
                  value={form.phonenumber}
                  onChange={handleChange}
                  placeholder="الرجاء إدخال رقم الهاتف"
                  className="w-full h-12 sm:h-14 p-2 sm:p-3 rounded-lg bg-gray-100 focus:outline-none"
                />
              </div>
              <div className="w-1/2">
                <label className="block mb-1 font-medium">البريد إلكتروني</label>
                <input
                  type="text"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="الرجاء إدخال البريد إلكتروني"
                  className="w-full h-12 sm:h-14 p-2 sm:p-3 rounded-lg bg-gray-100 focus:outline-none"
                />
              </div>
            </div>
          </div>
          {/* Left Column: Upload Photo */}
          <div className="space-y-4 flex flex-col justify-center items-center">
            {/* Show preview if new image selected, else show current profile photo */}

            <p className="mb-2">تغيير صورتك</p>
            <label
              htmlFor="file-upload"
              className="flex flex-col bg-gray-200 items-center w-full sm:w-60 md:w-70 h-32 sm:h-36 justify-center border-2 border-dashed border-gray-300 rounded-lg p-3 sm:p-4 cursor-pointer hover:border-blue-500 transition"
            >
              {/* Show preview if new image selected, else show current profile photo, inside the input */}
              {(previewUrl || currentImageUrl) && (
                <img
                  src={previewUrl || currentImageUrl}
                  alt="الصورة الشخصية"
                  className="mb-2 mt-2 w-20 h-20 rounded-full object-cover border border-gray-300"
                  style={{ alignSelf: 'center' }}
                />
              )}
              <svg
                className="w-6 h-6 sm:w-8 sm:h-8 text-blue-500 mb-1"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              <span className="text-gray-500 text-xs sm:text-sm">
                لتحميل صورتك، <span className="text-blue-500 font-semibold">انقر هنا</span>
              </span>
              <span className="text-gray-400 text-xs mt-1">
                التنسيقات المدعومة: JPG, PNG 
              </span>
              <input id="file-upload" type="file" className="hidden" onChange={handleImageChange} />
              {/* Show selected file name if exists */}
              {imageFileName && (
                <span className="text-green-600 text-xs mt-2">تم اختيار الملف: {imageFileName}</span>
              )}
            </label>
          </div>
        </div>
        <button
          className="bg-cyan-600 w-full sm:w-55 h-12 sm:h-13 mt-6 sm:mt-10 hover:bg-teal-600 text-white py-2 px-4 rounded-lg"
          onClick={handleUpdate}
          disabled={loading}
        >
          {loading ? 'جاري التحديث...' : 'تحديث الملف الشخصي'}
        </button>
        {error && <div className="text-red-500 mt-2">{error}</div>}
        {success && <div className="text-green-500 mt-2">{success}</div>}
        {/* Show uploaded image file name after fetch/update if exists */}
        {imageFileName && (
          <div className="text-blue-600 mt-2 text-xs">الصورة الحالية: {imageFileName}</div>
        )}
      </div>
      {/* Contact & Security Section */}
      <div className="bg-white shadow rounded-lg mt-6 sm:mt-10 p-4 sm:p-6 md:p-6 max-w-6xl mx-auto">
        <h2 className="text-xl sm:text-2xl font-bold text-black mb-4 sm:mb-6">معلومات الاتصال والأمن</h2>
        {/* First row: street, city, zipCode */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-10 md:gap-20 mb-6">
          <div>
            <label className="block mb-1 font-medium">الشارع</label>
            <input
              type="text"
              name="street"
              value={form.address.street}
              onChange={handleChange}
              placeholder="الرجاء إدخال اسم الشارع"
              className="w-full h-12 sm:h-14 p-2 sm:p-3 rounded-lg bg-gray-100 focus:outline-none"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">المدينة</label>
            <input
              type="text"
              name="city"
              value={form.address.city}
              onChange={handleChange}
              placeholder="الرجاء إدخال المدينة"
              className="w-full h-12 sm:h-14 p-2 sm:p-3 rounded-lg bg-gray-100 focus:outline-none"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">الرمز البريدي</label>
            <input
              type="text"
              name="zipCode"
              value={form.address.zipCode}
              onChange={handleChange}
              placeholder="الرجاء إدخال الرمز البريدي"
              className="w-full h-12 sm:h-14 p-2 sm:p-3 rounded-lg bg-gray-100 focus:outline-none"
            />
          </div>
        </div>
        {/* Second row: password and confirmPassword */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-10 md:gap-20 mb-6">
          <div>
            <label className="block mb-1 font-medium">كلمة المرور الجديدة</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="الرجاء إدخال كلمة المرور الجديدة"
              className="w-full h-12 sm:h-14 p-2 sm:p-3 rounded-lg bg-gray-100 focus:outline-none"
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">تأكيد كلمة المرور الجديدة</label>
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="الرجاء إدخال كلمة المرور الجديدة"
              className="w-full h-12 sm:h-14 p-2 sm:p-3 rounded-lg bg-gray-100 focus:outline-none"
            />
          </div>
        </div>
        <button
          className="bg-cyan-600 w-full sm:w-55 h-12 sm:h-13 mt-6 sm:mt-10 hover:bg-teal-600 text-white py-2 px-4 rounded-lg"
          onClick={handleUpdate}
          disabled={loading}
        >
          {loading ? 'جاري التحديث...' : 'تحديث الملف الشخصي'}
        </button>
        {error && <div className="text-red-500 mt-2">{error}</div>}
        {success && <div className="text-green-500 mt-2">{success}</div>}
      </div>
    </div>
  );
}
