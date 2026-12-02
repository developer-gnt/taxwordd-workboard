import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Service, ServiceStatus, SubService } from '../../types';
import { SERVICE_CATEGORIES } from '../../data/seedServices';
import { SERVICE_ICON_OPTIONS, ServiceIcon } from './ServiceIcon';
import { generateId } from '../../utils/idUtils';
import { X, AlertCircle, Plus, Trash2, Upload } from 'lucide-react';

interface ServiceModalProps {
  service: Service | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ServiceModal: React.FC<ServiceModalProps> = ({ service, isOpen, onClose }) => {
  const { createService, updateService, services } = useApp();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>(SERVICE_CATEGORIES[0]);
  const [icon, setIcon] = useState<string>('layers');
  const [status, setStatus] = useState<ServiceStatus>('ACTIVE');
  const [subServices, setSubServices] = useState<SubService[]>([]);
  const [subServiceInput, setSubServiceInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isEditing = !!service;

  const categoryOptions = Array.from(
    new Set([
      ...SERVICE_CATEGORIES,
      ...services.map((s) => s.category).filter(Boolean),
    ])
  );

  useEffect(() => {
    if (service) {
      setName(service.name);
      setDescription(service.description || '');
      setCategory(service.category || SERVICE_CATEGORIES[0]);
      setIcon(service.icon || 'layers');
      setStatus(service.status);
      setSubServices(service.subServices ? [...service.subServices] : []);
      setSubServiceInput('');
      setError('');
    } else {
      setName('');
      setDescription('');
      setCategory(SERVICE_CATEGORIES[0]);
      setIcon('layers');
      setStatus('ACTIVE');
      setSubServices([]);
      setSubServiceInput('');
      setError('');
    }
  }, [service, isOpen]);

  if (!isOpen) return null;

  const handleAddSubService = () => {
    const trimmed = subServiceInput.trim();
    if (!trimmed) return;
    setSubServices((prev) => [...prev, { id: generateId('sub'), name: trimmed }]);
    setSubServiceInput('');
  };

  const handleRemoveSubService = (id: string) => {
    setSubServices((prev) => prev.filter((s) => s.id !== id));
  };

  const handleIconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file for the service icon.');
      return;
    }
    if (file.size > 512 * 1024) {
      setError('Icon image must be smaller than 512 KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setIcon(reader.result);
        setError('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Service name is required');
      return;
    }

    const finalSubServices = [...subServices];
    if (subServiceInput.trim()) {
      finalSubServices.push({
        id: generateId('sub'),
        name: subServiceInput.trim(),
      });
    }

    setLoading(true);
    let res;
    if (isEditing && service) {
      res = await updateService(service.id, {
        name: name.trim(),
        description: description.trim(),
        category,
        icon,
        subServices: finalSubServices,
        status,
      });
    } else {
      res = await createService({
        name: name.trim(),
        description: description.trim(),
        category,
        icon,
        subServices: finalSubServices,
        status,
      });
    }
    setLoading(false);

    if (res.success) {
      onClose();
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
      <div
        id="modal-service"
        className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              {isEditing ? 'Edit Service' : 'Add Service'}
            </h2>
            <p className="text-xs text-slate-500">
              Configure service details, category, icon, and associated sub-services
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="input-service-name" className="block font-bold text-slate-700 mb-1">
              Service Name <span className="text-rose-500">*</span>
            </label>
            <input
              id="input-service-name"
              type="text"
              required
              placeholder="e.g. GST Compliance"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-xs"
            />
          </div>

          <div>
            <label htmlFor="input-service-description" className="block font-bold text-slate-700 mb-1">
              Service Description
            </label>
            <textarea
              id="input-service-description"
              rows={2}
              placeholder="Enter service description..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="select-service-category" className="block font-bold text-slate-700 mb-1">
                Category
              </label>
              <select
                id="select-service-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-xs bg-white cursor-pointer"
              >
                {categoryOptions.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="select-service-status" className="block font-bold text-slate-700 mb-1">
                Status
              </label>
              <select
                id="select-service-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ServiceStatus)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-xs bg-white cursor-pointer"
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </div>

          {/* Optional Service Icon */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block font-bold text-slate-700">
                Service Icon <span className="font-normal text-slate-400">(Optional)</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleIconUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <Upload className="w-3 h-3" />
                  <span>Upload Icon</span>
                </button>
                {icon.startsWith('data:image/') && (
                  <button
                    type="button"
                    onClick={() => setIcon('layers')}
                    className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 p-2.5 rounded-xl bg-slate-50/70 border border-slate-200/80">
              {icon.startsWith('data:image/') ? (
                <div className="flex items-center gap-2.5 px-1">
                  <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center">
                    <ServiceIcon icon={icon} className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-medium text-slate-600">
                    Custom uploaded icon selected
                  </span>
                </div>
              ) : (
                SERVICE_ICON_OPTIONS.map((opt) => {
                  const selected = icon === opt.key;
                  const IconComp = opt.Icon;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      onClick={() => setIcon(opt.key)}
                      title={opt.label}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
                        selected
                          ? 'bg-blue-600 text-white shadow-xs'
                          : 'bg-white text-slate-500 border border-slate-200 hover:border-blue-300 hover:text-blue-600'
                      }`}
                    >
                      <IconComp className="w-4 h-4" />
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Sub-services */}
          <div>
            <label htmlFor="input-sub-service" className="block font-bold text-slate-700 mb-1">
              Sub-services <span className="font-normal text-slate-400">({subServices.length} added)</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                id="input-sub-service"
                type="text"
                placeholder="e.g. GSTR-1 (Outward Supplies Return)"
                value={subServiceInput}
                onChange={(e) => setSubServiceInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubService();
                  }
                }}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-xs"
              />
              <button
                id="btn-add-sub-service"
                type="button"
                onClick={handleAddSubService}
                disabled={!subServiceInput.trim()}
                className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700 font-semibold text-xs transition-colors flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            {subServices.length > 0 && (
              <ul className="mt-2.5 space-y-1.5 max-h-40 overflow-y-auto pr-0.5">
                {subServices.map((sub, idx) => (
                  <li
                    key={sub.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-slate-700"
                  >
                    <span className="truncate font-medium">
                      <span className="text-slate-400 mr-1.5">{idx + 1}.</span>
                      {sub.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubService(sub.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer shrink-0"
                      title="Remove sub-service"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              id="btn-submit-service"
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
            >
              {loading ? 'Saving...' : isEditing ? 'Save Changes' : 'Save Service'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

