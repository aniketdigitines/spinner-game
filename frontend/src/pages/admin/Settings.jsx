import { useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Card, Input, Button } from '../../components/ui/components';
import { QrCode, Upload } from 'lucide-react';

export default function Settings() {
  const [upiId, setUpiId] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    formData.append('upiId', upiId);
    // Matches backend expectation: req.files.qrCodeFile
    if (image) formData.append('qrCodeFile', image);

    try {
      await api.post('/admin/upi', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Payment details updated successfully');
      setUpiId('');
      setImage(null);
    } catch (error) {
      toast.error('Failed to update details');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <Card className="bg-slate-900 border-slate-800 p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="p-3 bg-indigo-600 rounded-xl shadow-lg shadow-indigo-500/30 text-white">
            <QrCode size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Payment Settings</h2>
            <p className="text-sm text-slate-400">
              Configure deposit Account & QR
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">
              UPI ID (VPA)
            </label>
            <Input
              type="text"
              placeholder="e.g. merchant@upi"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="bg-slate-950 border-slate-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-400 mb-2">
              Upload QR Code Image
            </label>
            <div className="border-2 border-dashed border-slate-700 hover:border-indigo-500 rounded-xl p-8 transition-colors text-center cursor-pointer relative group">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImage(e.target.files[0])}
                className="absolute inset-0 opacity-0 cursor-pointer z-10"
              />
              <div className="flex flex-col items-center gap-3">
                <div className="p-4 bg-slate-800 rounded-full group-hover:bg-indigo-600/20 group-hover:text-indigo-400 transition-colors">
                  <Upload
                    size={24}
                    className="text-slate-400 group-hover:text-indigo-400"
                  />
                </div>
                {image ? (
                  <p className="font-medium text-green-400">{image.name}</p>
                ) : (
                  <p className="text-sm text-slate-500">
                    Click to upload or drag and drop
                  </p>
                )}
              </div>
            </div>
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Updating...' : 'Save Configuration'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
