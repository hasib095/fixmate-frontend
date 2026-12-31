"use client";

const categories = ["Smartphone", "Laptop & PC", "AC", "Refrigerator", "TV", "Washing Machine", "Electrical"];
const modes = ["Home Visit", "Shop Drop-off"];

export default function ServiceForm({ service, user, onSave, saving = false, buttonLabel = "Submit for approval" }) {
  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    onSave({
      title: data.get("title"),
      category: data.get("category"),
      description: data.get("description"),
      basePrice: Number(data.get("basePrice")),
      estimatedDuration: data.get("estimatedDuration"),
      serviceMode: data.get("serviceMode"),
      serviceArea: data.get("serviceArea"),
      imageFile: data.get("imageFile"),
      existingImage: service?.image || "",
    }, form);
  }

  return (
    <form className="dashboard-service-form" onSubmit={submit}>
      <div className="dashboard-form-grid">
        <div className="field">
          <label htmlFor="service-title">Service title</label>
          <input defaultValue={service?.title || ""} id="service-title" maxLength={120} minLength={3} name="title" placeholder="e.g. Laptop screen replacement" required />
        </div>
        <div className="field">
          <label htmlFor="service-category">Category</label>
          <select defaultValue={service?.category || categories[0]} id="service-category" name="category">
            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
        </div>
        <div className="field dashboard-form-full">
          <label htmlFor="service-description">What's included?</label>
          <textarea defaultValue={service?.description || ""} id="service-description" minLength={20} name="description" placeholder="Describe the service (at least 20 characters)" required />
        </div>
        <div className="field">
          <label htmlFor="service-price">Starting price (USD)</label>
          <input defaultValue={service?.basePrice ?? ""} id="service-price" max="100000" min="0.5" name="basePrice" placeholder="25.00" required step="0.01" type="number" />
        </div>
        <div className="field">
          <label htmlFor="service-duration">Estimated duration</label>
          <input defaultValue={service?.estimatedDuration || ""} id="service-duration" name="estimatedDuration" placeholder="e.g. 2–3 hours" required />
        </div>
        <div className="field">
          <label htmlFor="service-mode">Service mode</label>
          <select defaultValue={service?.serviceMode || modes[0]} id="service-mode" name="serviceMode">
            {modes.map((mode) => <option key={mode} value={mode}>{mode}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="service-area">Service area</label>
          <input defaultValue={service?.serviceArea || ""} id="service-area" name="serviceArea" placeholder="e.g. Mirpur, Dhaka" required />
        </div>
        <div className="field dashboard-form-full">
          <label htmlFor="service-image-file">Service image</label>
          <input accept="image/jpeg,image/png,image/webp" className="service-image-input" id="service-image-file" name="imageFile" required={!service?.image} type="file" />
          <small>JPEG, PNG or WebP · up to 5 MB. Uploaded to ImgBB when submitted.</small>
          {service?.image && <img alt="Current service" className="service-form-preview" src={service.image} />}
        </div>
        <div className="field">
          <label htmlFor="technician-name">Technician name</label>
          <input id="technician-name" readOnly value={user?.name || ""} />
        </div>
        <div className="field">
          <label htmlFor="technician-email">Technician email</label>
          <input id="technician-email" readOnly value={user?.email || ""} />
        </div>
      </div>
      <button className="button" disabled={saving} type="submit">{saving ? "Uploading image…" : buttonLabel}</button>
    </form>
  );
}
