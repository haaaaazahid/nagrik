import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { useDropzone } from 'react-dropzone';
import { 
  Camera, 
  Video, 
  Mic, 
  MapPin, 
  AlertTriangle, 
  ChevronRight, 
  ChevronLeft, 
  Upload, 
  X,
  CheckCircle2,
  Loader2
} from 'lucide-react';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import GoogleMapPicker from '../components/GoogleMapPicker';

const steps = ['Evidence', 'Details', 'Location', 'Review'];

const categories = [
  { id: 'ROADS', name: 'Potholes / Road Damage', icon: AlertTriangle },
  { id: 'WASTE', name: 'Garbage / Illegal Dumping', icon: Trash2 },
  { id: 'ELEC', name: 'Streetlights / Electricity', icon: Lightbulb },
  { id: 'WATER', name: 'Water Leakage / Sewage', icon: Droplets },
  { id: 'SAFETY', name: 'Public Safety', icon: Shield },
  { id: 'TRAFFIC', name: 'Traffic / Parking', icon: Car },
];

const Report = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [files, setFiles] = useState([]);
  const [audioBlob, setAudioBlob] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [location, setLocation] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [transcript, setTranscript] = useState('');
  
  const mediaRecorder = useRef(null);
  const navigate = useNavigate();
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      category: 'ROADS',
      priority: 'Medium'
    }
  });

  const onDrop = (acceptedFiles) => {
    setFiles(prev => [...prev, ...acceptedFiles.map(file => Object.assign(file, {
      preview: URL.createObjectURL(file)
    }))].slice(0, 7));
  };

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept: { 'image/*': [], 'video/*': [] },
    maxFiles: 5
  });

  const startRecording = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    mediaRecorder.current = new MediaRecorder(stream);
    mediaRecorder.current.ondataavailable = (e) => {
      setAudioBlob(e.data);
    };
    mediaRecorder.current.start();
    setIsRecording(true);
  };

  const stopRecording = () => {
    mediaRecorder.current.stop();
    setIsRecording(false);
  };

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, steps.length - 1));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 0));

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description);
    formData.append('category', data.category);
    formData.append('priority', data.priority);
    formData.append('latitude', location?.lat);
    formData.append('longitude', location?.lng);
    formData.append('address', location?.address || '');
    if (transcript) formData.append('transcript', transcript);
    if (transcript) formData.append('transcript', transcript);

    files.forEach(file => {
      if (file.type.startsWith('image/')) formData.append('images', file);
      else if (file.type.startsWith('video/')) formData.append('videos', file);
    });

    if (audioBlob) {
      formData.append('audio', audioBlob, 'report_audio.webm');
    }

    try {
      await api.post('/complaints', formData, {
      });
      navigate('/dashboard', { state: { message: 'Complaint filed successfully!' } });
    } catch (error) {
      console.error('Submission error:', error);
      alert(error.response?.data?.message || 'Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Progress Bar */}
      <div className="flex justify-between mb-12 relative">
        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-white/5 -translate-y-1/2 z-0" />
        {steps.map((step, i) => (
          <div key={step} className="relative z-10 flex flex-col items-center gap-2">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black transition-all ${
              i <= currentStep ? 'bg-primary text-white scale-110 shadow-lg shadow-primary/30' : 'bg-[#16161a] text-gray-500'
            }`}>
              {i < currentStep ? <CheckCircle2 size={20} /> : i + 1}
            </div>
            <span className={`text-[10px] font-black uppercase tracking-widest ${i <= currentStep ? 'text-white' : 'text-gray-600'}`}>
              {step}
            </span>
          </div>
        ))}
      </div>

      <div className="glass-card p-8 border-white/10 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-secondary to-accent opacity-50" />
        
        <form onSubmit={handleSubmit(onSubmit)}>
          <AnimatePresence mode="wait">
            {currentStep === 0 && (
              <motion.div
                key="step0"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="text-center space-y-2">
                  <h2 className="text-3xl font-black tracking-tighter">Visual Evidence</h2>
                  <p className="text-gray-500 font-medium uppercase text-xs tracking-widest">Upload photos or record a voice complaint</p>
                </div>

                <div {...getRootProps()} className="border-2 border-dashed border-white/10 rounded-3xl p-12 text-center hover:border-primary/50 transition-all cursor-pointer bg-white/[0.02] group">
                  <input {...getInputProps()} />
                  <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Upload className="text-primary" size={32} />
                  </div>
                  <p className="text-white font-black text-xl mb-2">Drag & Drop Evidence</p>
                  <p className="text-gray-500 text-sm font-semibold italic">Images and Videos are supported (Max 5)</p>
                </div>

                {files.length > 0 && (
                  <div className="grid grid-cols-4 gap-4">
                    {files.map((file, i) => (
                      <div key={i} className="relative group rounded-xl overflow-hidden aspect-square border border-white/10">
                        {file.type.startsWith('image/') ? (
                          <img src={file.preview} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-black/40 flex items-center justify-center"><Video size={24} /></div>
                        )}
                        <button 
                          type="button"
                          onClick={(e) => { e.stopPropagation(); setFiles(files.filter((_, idx) => idx !== i)); }}
                          className="absolute top-1 right-1 p-1 bg-red-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="relative">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"></div></div>
                  <div className="relative flex justify-center text-xs uppercase"><span className="bg-[#16161a] px-2 text-gray-500 font-black">OR RECORD AUDIO</span></div>
                </div>

                <div className="flex items-center justify-center gap-6">
                  <button
                    type="button"
                    onClick={isRecording ? stopRecording : startRecording}
                    className={`w-20 h-20 rounded-full flex items-center justify-center transition-all ${
                      isRecording ? 'bg-red-500 animate-pulse' : 'bg-white/5 border border-white/10 hover:border-primary/50 text-primary'
                    }`}
                  >
                    <Mic size={32} />
                  </button>
                  <div className="text-left">
                    <div className="text-sm font-black text-white">{isRecording ? 'Recording...' : audioBlob ? 'Audio Captured' : 'Tap to record voice'}</div>
                    <div className="text-xs text-gray-500 font-bold uppercase tracking-widest">Explain the issue verbally</div>
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center space-y-2 mb-8">
                  <h2 className="text-3xl font-black tracking-tighter">Issue Details</h2>
                  <p className="text-gray-500 font-medium uppercase text-xs tracking-widest">Help us classify your report correctly</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Problem Title</label>
                    <input
                      {...register('title', { required: true })}
                      placeholder="e.g., Massive Pothole on Main St"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white font-semibold focus:ring-2 focus:ring-primary/30 outline-none transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Category</label>
                      <select
                        {...register('category')}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white font-semibold focus:ring-2 focus:ring-primary/30 outline-none transition-all appearance-none"
                      >
                        {categories.map(c => <option key={c.id} value={c.id} className="bg-background">{c.name}</option>)}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Urgency</label>
                      <select
                        {...register('priority')}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white font-semibold focus:ring-2 focus:ring-primary/30 outline-none transition-all appearance-none"
                      >
                        <option value="Low" className="bg-background">Low</option>
                        <option value="Medium" className="bg-background">Medium</option>
                        <option value="High" className="bg-background">High</option>
                        <option value="Emergency" className="bg-background">Emergency</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-gray-500 ml-2">Full Description</label>
                    <textarea
                      {...register('description', { required: true })}
                      rows="4"
                      placeholder="Describe the issue in detail..."
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-white font-semibold focus:ring-2 focus:ring-primary/30 outline-none transition-all resize-none"
                    ></textarea>
                  </div>
                </div>
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center space-y-2 mb-8">
                  <h2 className="text-3xl font-black tracking-tighter">Pinpoint Location</h2>
                  <p className="text-gray-500 font-medium uppercase text-xs tracking-widest">Mark the exact spot of the problem</p>
                </div>

                <GoogleMapPicker onLocationSelect={(loc) => setLocation(loc)} />
              </motion.div>
            )}

            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="text-center space-y-2">
                  <CheckCircle2 className="mx-auto text-primary animate-bounce" size={48} />
                  <h2 className="text-3xl font-black tracking-tighter">Final Review</h2>
                  <p className="text-gray-500 font-medium uppercase text-xs tracking-widest">Check your report before submission</p>
                </div>

                <div className="space-y-4">
                   <div className="glass-card p-6 border-white/5 space-y-4">
                      <div>
                        <div className="text-[10px] font-black text-primary uppercase tracking-widest">Problem</div>
                        <div className="text-xl font-black">{watch('title')}</div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Category</div>
                          <div className="text-sm font-bold">{watch('category')}</div>
                        </div>
                        <div>
                          <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Priority</div>
                          <div className="text-sm font-bold">{watch('priority')}</div>
                        </div>
                      </div>
                      <div>
                        <div className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Location</div>
                        <div className="text-sm font-bold truncate">{location?.address || `${location?.lat}, ${location?.lng}`}</div>
                      </div>
                   </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between mt-12 pt-8 border-t border-white/5">
            <button
              type="button"
              onClick={prevStep}
              className={`flex items-center gap-2 font-black uppercase text-xs tracking-widest transition-all ${
                currentStep === 0 ? 'opacity-0 pointer-events-none' : 'text-gray-400 hover:text-white'
              }`}
            >
              <ChevronLeft size={16} /> Back
            </button>

            {currentStep < steps.length - 1 ? (
              <button
                type="button"
                onClick={nextStep}
                className="btn-primary flex items-center gap-2 group"
              >
                Next Step <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary flex items-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>Submitting <Loader2 size={18} className="animate-spin" /></>
                ) : (
                  <>Broadcast Report <CheckCircle2 size={18} /></>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

// Clean imports for the component
import { Trash2, Lightbulb, Droplets, Shield, Car } from 'lucide-react';

export default Report;
