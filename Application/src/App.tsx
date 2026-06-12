// import React, { useState, useEffect, useRef } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import * as THREE from 'three';
// import { 
//   ChevronRight, 
//   ChevronLeft, 
//   Check, 
//   User, 
//   GraduationCap, 
//   Briefcase, 
//   Target, 
//   FileText, 
//   AlertCircle,
//   Sparkles,
//   Send,
//   RotateCcw,
//   Shield,
//   Phone,
//   MapPin,
//   BookOpen,
//   Users,
//   Award,
//   Upload,
//   File,
//   X,
//   CheckCircle2
// } from 'lucide-react';
// import { RECRUITMENT_API, getAxiosError } from './helper'

// // --- Types ---
// interface FormData {
//   fullNames: string;
//   idNumber: string;
//   age: string;
//   gender: string;
//   physicalAddress: string;
//   contactTelephone: string;
//   alternativeContact: string;
//   highestEducation: string;
//   nextOfKin: string;
//   nextOfKinRelationship: string;
//   nextOfKinContact: string;
//   currentInvolvement: string;
//   currentInvolvementOther: string;
//   qualificationCompanyDetails: string;
//   programmeChoices: Array<{
//     choice: string;
//     learnership: boolean;
//     apprenticeship: boolean;
//   }>;
//   selectionReasons: string;
//   documentsAttached: boolean;
//   signature: string;
//   date: string;
// }

// interface UploadedFile {
//   id: string;
//   name: string;
//   size: number;
//   type: string;
//   file: File;
//   status: 'uploading' | 'uploaded' | 'error';
//   progress: number;
// }

// interface StepConfig {
//   id: number;
//   title: string;
//   description: string;
//   icon: React.ReactNode;
// }

// // --- Constants ---
// const STEPS: StepConfig[] = [
//   { id: 1, title: 'Personal', description: 'Basic details', icon: <User className="w-4 h-4" /> },
//   { id: 2, title: 'Contact', description: 'Reach you', icon: <GraduationCap className="w-4 h-4" /> },
//   { id: 3, title: 'Status', description: 'Your situation', icon: <Briefcase className="w-4 h-4" /> },
//   { id: 4, title: 'Choices', description: 'Preferences', icon: <Target className="w-4 h-4" /> },
//   { id: 5, title: 'Motivation', description: 'Why you?', icon: <FileText className="w-4 h-4" /> },
//   { id: 6, title: 'Documents', description: 'Upload files', icon: <Upload className="w-4 h-4" /> },
//   { id: 7, title: 'Declare', description: 'Final step', icon: <Shield className="w-4 h-4" /> },
// ];

// const involvementOptions = [
//   { value: 'Student', label: 'Student' },
//   { value: 'Other training', label: 'Other Training' },
//   { value: 'Employed', label: 'Employed' },
//   { value: 'Unemployed', label: 'Unemployed' },
//   { value: 'Other', label: 'Other' }
// ];

// const educationLevels = [
//   'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12 / Matric',
//   'NC(V) Level 2-4', 'N1-N3', 'N4-N6', 'Certificate',
//   'Diploma', 'Degree', 'Post Graduate', 'Other'
// ];

// const initialFormData: FormData = {
//   fullNames: '', idNumber: '', age: '', gender: '',
//   physicalAddress: '', contactTelephone: '', alternativeContact: '',
//   highestEducation: '', nextOfKin: '', nextOfKinRelationship: '',
//   nextOfKinContact: '', currentInvolvement: '', currentInvolvementOther: '',
//   qualificationCompanyDetails: '',
//   programmeChoices: [
//     { choice: '1', learnership: false, apprenticeship: false },
//     { choice: '2', learnership: false, apprenticeship: false },
//     { choice: '3', learnership: false, apprenticeship: false }
//   ],
//   selectionReasons: '', documentsAttached: false,
//   signature: '', date: ''
// };

// // --- Allowed file types (based on recruitment requirements) ---
// const ALLOWED_FILE_TYPES = [
//   'application/pdf',
//   'application/msword',
//   'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
//   'image/jpeg',
//   'image/png',
//   'image/jpg'
// ];
// const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
// const MAX_FILES = 5;

// // --- Google Fonts Loader ---
// const GoogleFonts = () => (
//   <style>{`
//     @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
//     * { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
//   `}</style>
// );

// // --- Three.js Background Component ---
// const ThreeBackground = () => {
//   const mountRef = useRef<HTMLDivElement>(null);
//   const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
//   const frameIdRef = useRef<number>(0);

//   useEffect(() => {
//     if (!mountRef.current) return;
//     const mount = mountRef.current;
//     const width = mount.offsetWidth;
//     const height = mount.offsetHeight;

//     const scene = new THREE.Scene();
//     const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
//     camera.position.z = 30;

//     const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
//     renderer.setSize(width, height);
//     renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
//     mount.appendChild(renderer.domElement);
//     rendererRef.current = renderer;

//     const particleCount = 80;
//     const positions = new Float32Array(particleCount * 3);
//     const velocities: { x: number; y: number; z: number }[] = [];
//     const colors = new Float32Array(particleCount * 3);

//     for (let i = 0; i < particleCount; i++) {
//       positions[i * 3] = (Math.random() - 0.5) * 60;
//       positions[i * 3 + 1] = (Math.random() - 0.5) * 40;
//       positions[i * 3 + 2] = (Math.random() - 0.5) * 30;
      
//       velocities.push({
//         x: (Math.random() - 0.5) * 0.015,
//         y: (Math.random() - 0.5) * 0.015,
//         z: (Math.random() - 0.5) * 0.008
//       });

//       const brightness = 0.3 + Math.random() * 0.4;
//       colors[i * 3] = brightness;
//       colors[i * 3 + 1] = brightness;
//       colors[i * 3 + 2] = brightness + 0.1;
//     }

//     const geometry = new THREE.BufferGeometry();
//     geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
//     geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

//     const material = new THREE.PointsMaterial({
//       size: 0.25,
//       vertexColors: true,
//       transparent: true,
//       opacity: 0.6,
//       sizeAttenuation: true
//     });

//     const particles = new THREE.Points(geometry, material);
//     scene.add(particles);

//     const lineMaterial = new THREE.LineBasicMaterial({
//       color: 0x334155,
//       transparent: true,
//       opacity: 0.1
//     });

//     const lineGeometry = new THREE.BufferGeometry();
//     const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
//     scene.add(lines);

//     const mouse = { x: 0, y: 0 };
//     const handleMouseMove = (e: MouseEvent) => {
//       mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
//       mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
//     };
//     window.addEventListener('mousemove', handleMouseMove);

//     const animate = () => {
//       frameIdRef.current = requestAnimationFrame(animate);
//       const posArray = geometry.attributes.position.array as Float32Array;
      
//       for (let i = 0; i < particleCount; i++) {
//         posArray[i * 3] += velocities[i].x;
//         posArray[i * 3 + 1] += velocities[i].y;
//         posArray[i * 3 + 2] += velocities[i].z;
//         if (Math.abs(posArray[i * 3]) > 30) velocities[i].x *= -1;
//         if (Math.abs(posArray[i * 3 + 1]) > 20) velocities[i].y *= -1;
//         if (Math.abs(posArray[i * 3 + 2]) > 15) velocities[i].z *= -1;
//         posArray[i * 3] += mouse.x * 0.0008;
//         posArray[i * 3 + 1] += mouse.y * 0.0008;
//       }
//       geometry.attributes.position.needsUpdate = true;

//       const linePositions: number[] = [];
//       const maxDistance = 8;
//       for (let i = 0; i < particleCount; i++) {
//         for (let j = i + 1; j < particleCount; j++) {
//           const dx = posArray[i * 3] - posArray[j * 3];
//           const dy = posArray[i * 3 + 1] - posArray[j * 3 + 1];
//           const dz = posArray[i * 3 + 2] - posArray[j * 3 + 2];
//           const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
//           if (dist < maxDistance) {
//             linePositions.push(
//               posArray[i * 3], posArray[i * 3 + 1], posArray[i * 3 + 2],
//               posArray[j * 3], posArray[j * 3 + 1], posArray[j * 3 + 2]
//             );
//           }
//         }
//       }
//       lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
//       particles.rotation.y += 0.0002;
//       renderer.render(scene, camera);
//     };

//     animate();

//     const handleResize = () => {
//       if (!mount) return;
//       const w = mount.offsetWidth;
//       const h = mount.offsetHeight;
//       camera.aspect = w / h;
//       camera.updateProjectionMatrix();
//       renderer.setSize(w, h);
//     };
//     window.addEventListener('resize', handleResize);

//     return () => {
//       cancelAnimationFrame(frameIdRef.current);
//       window.removeEventListener('mousemove', handleMouseMove);
//       window.removeEventListener('resize', handleResize);
//       renderer.dispose();
//       geometry.dispose();
//       material.dispose();
//       lineGeometry.dispose();
//       lineMaterial.dispose();
//       if (mount.contains(renderer.domElement)) {
//         mount.removeChild(renderer.domElement);
//       }
//     };
//   }, []);

//   return (
//     <div 
//       ref={mountRef} 
//       style={{ 
//         position: 'absolute', 
//         top: 0, 
//         left: 0, 
//         width: '100%', 
//         height: '100%',
//         zIndex: 0,
//         pointerEvents: 'none'
//       }} 
//     />
//   );
// };

// // --- Reusable Components ---

// const ProgressBar = ({ currentStep, totalSteps }: { currentStep: number; totalSteps: number }) => (
//   <div className="w-full mb-6">
//     <div className="flex justify-between mb-1.5">
//       {Array.from({ length: totalSteps }, (_, i) => i + 1).map((step) => (
//         <div key={step} className="flex flex-col items-center flex-1">
//           <motion.div
//             initial={false}
//             animate={{
//               backgroundColor: step <= currentStep ? '#3b82f6' : '#1e293b',
//               scale: step === currentStep ? 1.05 : 1,
//               borderColor: step <= currentStep ? '#3b82f6' : '#334155'
//             }}
//             className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold mb-1 border-2 transition-colors ${
//               step <= currentStep ? 'text-white' : 'text-slate-500'
//             }`}
//           >
//             {step < currentStep ? <Check className="w-3.5 h-3.5" /> : step}
//           </motion.div>
//         </div>
//       ))}
//     </div>
//     <div className="relative h-1.5 bg-slate-800 rounded-full overflow-hidden">
//       <motion.div
//         className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
//         initial={{ width: 0 }}
//         animate={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
//         transition={{ duration: 0.4, ease: "easeInOut" }}
//       />
//     </div>
//   </div>
// );

// const InputField = ({ 
//   label, 
//   name, 
//   value, 
//   onChange, 
//   type = 'text', 
//   placeholder = '', 
//   required = false,
//   icon: Icon
// }: any) => (
//   <div className="space-y-1">
//     <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
//       {Icon && <Icon className="w-3.5 h-3.5 text-blue-400" />}
//       {label}
//       {required && <span className="text-red-400">*</span>}
//     </label>
//     <input
//       type={type}
//       name={name}
//       value={value}
//       onChange={onChange}
//       placeholder={placeholder}
//       className="w-full px-3 py-2 bg-slate-800/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all outline-none text-sm text-slate-200 placeholder:text-slate-600"
//     />
//   </div>
// );

// const SelectField = ({ label, name, value, onChange, options, required = false }: any) => (
//   <div className="space-y-1">
//     <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//       {label}
//       {required && <span className="text-red-400">*</span>}
//     </label>
//     <div className="relative">
//       <select
//         name={name}
//         value={value}
//         onChange={onChange}
//         className="w-full px-3 py-2 bg-slate-800/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all outline-none text-sm text-slate-200 appearance-none cursor-pointer"
//       >
//         <option value="" className="bg-slate-800">Select an option</option>
//         {options.map((opt: any) => (
//           <option key={opt.value || opt} value={opt.value || opt} className="bg-slate-800">
//             {opt.label || opt}
//           </option>
//         ))}
//       </select>
//       <ChevronRight className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 rotate-90 pointer-events-none" />
//     </div>
//   </div>
// );

// // File Upload Component
// interface FileUploadProps {
//   uploadedFiles: UploadedFile[];
//   onFileAdd: (files: File[]) => void;
//   onFileRemove: (id: string) => void;
// }

// const FileUploadArea: React.FC<FileUploadProps> = ({ uploadedFiles, onFileAdd, onFileRemove }) => {
//   const fileInputRef = useRef<HTMLInputElement>(null);
//   const [isDragging, setIsDragging] = useState(false);

//   const handleDragOver = (e: React.DragEvent) => {
//     e.preventDefault();
//     setIsDragging(true);
//   };

//   const handleDragLeave = (e: React.DragEvent) => {
//     e.preventDefault();
//     setIsDragging(false);
//   };

//   const handleDrop = (e: React.DragEvent) => {
//     e.preventDefault();
//     setIsDragging(false);
//     const files = Array.from(e.dataTransfer.files);
//     onFileAdd(files);
//   };

//   const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
//     const files = Array.from(e.target.files || []);
//     onFileAdd(files);
//     if (fileInputRef.current) fileInputRef.current.value = '';
//   };

//   const formatFileSize = (bytes: number): string => {
//     if (bytes < 1024) return bytes + ' B';
//     if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
//     return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
//   };

//   const getFileIcon = (fileType: string) => {
//     if (fileType.includes('pdf')) return '📄';
//     if (fileType.includes('image')) return '🖼️';
//     if (fileType.includes('word')) return '📝';
//     return '📎';
//   };

//   return (
//     <div className="space-y-3">
//       <div
//         onDragOver={handleDragOver}
//         onDragLeave={handleDragLeave}
//         onDrop={handleDrop}
//         className={`border-2 border-dashed rounded-xl p-4 text-center transition-all cursor-pointer ${
//           isDragging 
//             ? 'border-blue-500 bg-blue-500/10' 
//             : 'border-slate-700 bg-slate-800/30 hover:border-slate-600 hover:bg-slate-800/50'
//         }`}
//         onClick={() => fileInputRef.current?.click()}
//       >
//         <input
//           ref={fileInputRef}
//           type="file"
//           multiple
//           accept={ALLOWED_FILE_TYPES.join(',')}
//           onChange={handleFileSelect}
//           className="hidden"
//         />
//         <Upload className="w-8 h-8 text-slate-500 mx-auto mb-2" />
//         <p className="text-xs text-slate-400">
//           Drag & drop or click to upload
//         </p>
//         <p className="text-[10px] text-slate-500 mt-1">
//           PDF, Word, JPEG, PNG (Max 5MB each)
//         </p>
//       </div>

//       {uploadedFiles.length > 0 && (
//         <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
//           {uploadedFiles.map((file) => (
//             <motion.div
//               key={file.id}
//               initial={{ opacity: 0, x: -10 }}
//               animate={{ opacity: 1, x: 0 }}
//               exit={{ opacity: 0, x: 10 }}
//               className="flex items-center justify-between p-2 bg-slate-800/40 border border-slate-700 rounded-lg"
//             >
//               <div className="flex items-center gap-2 flex-1 min-w-0">
//                 <span className="text-lg">{getFileIcon(file.type)}</span>
//                 <div className="flex-1 min-w-0">
//                   <p className="text-xs text-slate-300 truncate">{file.name}</p>
//                   <p className="text-[10px] text-slate-500">{formatFileSize(file.size)}</p>
//                 </div>
//               </div>
//               <button
//                 type="button"
//                 onClick={() => onFileRemove(file.id)}
//                 className="p-1 hover:bg-slate-700 rounded-full transition-colors"
//               >
//                 <X className="w-3.5 h-3.5 text-slate-400 hover:text-red-400" />
//               </button>
//             </motion.div>
//           ))}
//         </div>
//       )}

//       <div className="bg-blue-500/5 border border-blue-500/10 rounded-lg p-2">
//         <p className="text-[10px] text-slate-500 text-center">
//           Required documents: <span className="text-blue-400">CV, Certified ID copy, Qualifications</span>
//         </p>
//       </div>
//     </div>
//   );
// };

// // --- Main Component ---

// export default function RecruitmentLanding() {

//   const [currentStep, setCurrentStep] = useState(1);
//   const [formData, setFormData] = useState<FormData>(initialFormData);
//   const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [submitStatus, setSubmitStatus] = useState<{ type: 'success' | 'error' | ''; message: string }>({ type: '', message: '' });
//   const [direction, setDirection] = useState(0);

//   const today = new Date().toISOString().split('T')[0];

//   const handleTextChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
//     const { name, value } = e.target;
//     setFormData(prev => ({ ...prev, [name]: value }));
//   };

//   const handleInvolvementChange = (value: string) => {
//     setFormData(prev => ({
//       ...prev,
//       currentInvolvement: value,
//       currentInvolvementOther: value === 'Other' ? prev.currentInvolvementOther : ''
//     }));
//   };

//   const handleProgrammeChoiceChange = (index: number, field: 'learnership' | 'apprenticeship', checked: boolean) => {
//     const updatedChoices = [...formData.programmeChoices];
//     updatedChoices[index] = { ...updatedChoices[index], [field]: checked };
//     setFormData(prev => ({ ...prev, programmeChoices: updatedChoices }));
//   };

//   const handleFileAdd = (newFiles: File[]) => {
//     const validFiles: UploadedFile[] = [];
//     const errors: string[] = [];

//     for (const file of newFiles) {
//       if (!ALLOWED_FILE_TYPES.includes(file.type)) {
//         errors.push(`${file.name}: Invalid file type`);
//         continue;
//       }
//       if (file.size > MAX_FILE_SIZE) {
//         errors.push(`${file.name}: File too large (max 5MB)`);
//         continue;
//       }
//       if (uploadedFiles.length + validFiles.length >= MAX_FILES) {
//         errors.push(`Maximum ${MAX_FILES} files allowed`);
//         break;
//       }
//       validFiles.push({
//         id: `${Date.now()}-${Math.random()}-${file.name}`,
//         name: file.name,
//         size: file.size,
//         type: file.type,
//         file: file,
//         status: 'uploaded',
//         progress: 100
//       });
//     }

//     if (errors.length > 0) {
//       setSubmitStatus({ type: 'error', message: errors.slice(0, 3).join('; ') });
//       setTimeout(() => setSubmitStatus({ type: '', message: '' }), 3000);
//     }

//     setUploadedFiles(prev => [...prev, ...validFiles]);
//   };

//   const handleFileRemove = (id: string) => {
//     setUploadedFiles(prev => prev.filter(f => f.id !== id));
//   };

//   const validateStep = (step: number): boolean => {
//     switch (step) {
//       case 1:
//         if (!formData.fullNames.trim()) { setSubmitStatus({ type: 'error', message: 'Please enter your full names.' }); return false; }
//         if (!formData.idNumber.trim()) { setSubmitStatus({ type: 'error', message: 'Please enter your ID number.' }); return false; }
//         break;
//       case 2:
//         if (!formData.contactTelephone.trim()) { setSubmitStatus({ type: 'error', message: 'Please provide a contact telephone number.' }); return false; }
//         break;
//       case 5:
//         if (!formData.selectionReasons.trim()) { setSubmitStatus({ type: 'error', message: 'Please provide your motivation statement.' }); return false; }
//         break;
//       case 6:
//         if (uploadedFiles.length === 0) { 
//           setSubmitStatus({ type: 'error', message: 'Please attach required documents (CV, Certified ID, Qualifications).' }); 
//           return false; 
//         }
//         break;
//       case 7:
//         if (!formData.documentsAttached) { setSubmitStatus({ type: 'error', message: 'Please confirm that required documents are attached.' }); return false; }
//         if (!formData.signature.trim()) { setSubmitStatus({ type: 'error', message: 'Please provide your signature (full name).' }); return false; }
//         if (!formData.date) { setSubmitStatus({ type: 'error', message: 'Please select the date.' }); return false; }
//         break;
//     }
//     setSubmitStatus({ type: '', message: '' });
//     return true;
//   };

//   const nextStep = () => {
//     if (validateStep(currentStep)) {
//       setDirection(1);
//       setCurrentStep(prev => Math.min(prev + 1, STEPS.length));
//     }
//   };

//   const prevStep = () => {
//     setDirection(-1);
//     setCurrentStep(prev => Math.max(prev - 1, 1));
//     setSubmitStatus({ type: '', message: '' });
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!validateStep(currentStep)) return;
  
//     setIsSubmitting(true);
//     setSubmitStatus({ type: '', message: '' });
  
//     try {
//       const submitFormData = new FormData();
      
//       // Create a clean object with only the form data (no extra fields)
//       const cleanFormData = {
//         fullNames: formData.fullNames,
//         idNumber: formData.idNumber,
//         age: formData.age,
//         gender: formData.gender,
//         physicalAddress: formData.physicalAddress,
//         contactTelephone: formData.contactTelephone,
//         alternativeContact: formData.alternativeContact,
//         highestEducation: formData.highestEducation,
//         nextOfKin: formData.nextOfKin,
//         nextOfKinRelationship: formData.nextOfKinRelationship,
//         nextOfKinContact: formData.nextOfKinContact,
//         currentInvolvement: formData.currentInvolvement,
//         currentInvolvementOther: formData.currentInvolvementOther,
//         qualificationCompanyDetails: formData.qualificationCompanyDetails,
//         programmeChoices: formData.programmeChoices,
//         selectionReasons: formData.selectionReasons,
//         signature: formData.signature,
//         date: formData.date
//       };
      
//       // Send formData as JSON string
//       submitFormData.append('formData', JSON.stringify(cleanFormData));
      
//       // Add files
//       uploadedFiles.forEach((file) => {
//         submitFormData.append('documents', file.file);
//       });
  
//       // Add owner/editor from auth
//       const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
//       if (currentUser?._id) {
//         submitFormData.append('owner', currentUser._id);
//         submitFormData.append('editor', currentUser._id);
//       }
    
//       const response = await RECRUITMENT_API.submitApplication(submitFormData);
        
//       setSubmitStatus({ 
//         type: 'success', 
//         message: 'Application submitted successfully! Your documents have been received.' 
//       });
      
//       // Reset form
//       setTimeout(() => {
//         setFormData(initialFormData);
//         setUploadedFiles([]);
//         setCurrentStep(1);
//       }, 3000);
      
//     } catch (error: any) {
//       console.error('Submission error:', error);
//       setSubmitStatus({ 
//         type: 'error', 
//         message: error?.message || 'Submission failed. Please try again.' 
//       });
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const resetForm = () => {
//     setFormData(initialFormData);
//     setUploadedFiles([]);
//     setCurrentStep(1);
//     setSubmitStatus({ type: '', message: '' });
//   };

//   const variants = {
//     enter: (direction: number) => ({
//       x: direction > 0 ? 30 : -30,
//       opacity: 0
//     }),
//     center: {
//       x: 0,
//       opacity: 1
//     },
//     exit: (direction: number) => ({
//       x: direction < 0 ? 30 : -30,
//       opacity: 0
//     })
//   };

//   const renderStep1 = () => (
//     <div className="space-y-4">
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//         <InputField label="Full Names" name="fullNames" value={formData.fullNames} onChange={handleTextChange} placeholder="Thabo M. Nkosi" required icon={User} />
//         <InputField label="ID Number" name="idNumber" value={formData.idNumber} onChange={handleTextChange} placeholder="000000 0000 000" required icon={Shield} />
//         <InputField label="Age" name="age" type="number" value={formData.age} onChange={handleTextChange} placeholder="24" />
//         <SelectField label="Gender" name="gender" value={formData.gender} onChange={handleTextChange} options={['Male', 'Female', 'Non-binary', 'Prefer not to say']} />
//       </div>
//       <InputField label="Physical Address" name="physicalAddress" value={formData.physicalAddress} onChange={handleTextChange} placeholder="Street, suburb, city, postal code" icon={MapPin} />
//     </div>
//   );

//   const renderStep2 = () => (
//     <div className="space-y-4">
//       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//         <InputField label="Contact Telephone" name="contactTelephone" type="tel" value={formData.contactTelephone} onChange={handleTextChange} placeholder="082 123 4567" required icon={Phone} />
//         <InputField label="Alternative Contact" name="alternativeContact" type="tel" value={formData.alternativeContact} onChange={handleTextChange} placeholder="Optional" />
//       </div>
//       <SelectField label="Highest Education" name="highestEducation" value={formData.highestEducation} onChange={handleTextChange} options={educationLevels} />
//       <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-4 space-y-3">
//         <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-300">
//           <Users className="w-4 h-4 text-blue-400" />
//           Next of Kin
//         </h4>
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//           <input type="text" name="nextOfKin" value={formData.nextOfKin} onChange={handleTextChange} placeholder="Full name" className="px-3 py-2 bg-slate-800/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none text-sm text-slate-200 placeholder:text-slate-600" />
//           <input type="text" name="nextOfKinRelationship" value={formData.nextOfKinRelationship} onChange={handleTextChange} placeholder="Relationship" className="px-3 py-2 bg-slate-800/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none text-sm text-slate-200 placeholder:text-slate-600" />
//           <input type="tel" name="nextOfKinContact" value={formData.nextOfKinContact} onChange={handleTextChange} placeholder="Contact" className="px-3 py-2 bg-slate-800/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none text-sm text-slate-200 placeholder:text-slate-600" />
//         </div>
//       </div>
//     </div>
//   );

//   const renderStep3 = () => (
//     <div className="space-y-4">
//       <div>
//         <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Current Involvement</label>
//         <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
//           {involvementOptions.map(opt => (
//             <motion.button
//               key={opt.value}
//               type="button"
//               whileTap={{ scale: 0.96 }}
//               onClick={() => handleInvolvementChange(opt.value)}
//               className={`px-3 py-2 rounded-lg border text-xs font-medium transition-all ${
//                 formData.currentInvolvement === opt.value
//                   ? 'border-blue-500 bg-blue-500/10 text-blue-400'
//                   : 'border-slate-700 bg-slate-800/30 text-slate-400 hover:border-slate-600 hover:text-slate-300'
//               }`}
//             >
//               {opt.label}
//             </motion.button>
//           ))}
//         </div>
//       </div>
//       <AnimatePresence>
//         {formData.currentInvolvement === 'Other' && (
//           <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
//             <InputField label="Specify Other" name="currentInvolvementOther" value={formData.currentInvolvementOther} onChange={handleTextChange} placeholder="Describe your involvement" />
//           </motion.div>
//         )}
//       </AnimatePresence>
//       <div>
//         <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
//           <BookOpen className="w-3.5 h-3.5 text-blue-400" />
//           Qualification / Company Details
//         </label>
//         <textarea name="qualificationCompanyDetails" value={formData.qualificationCompanyDetails} onChange={handleTextChange} rows={2} className="w-full px-3 py-2 bg-slate-800/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none text-sm text-slate-200 placeholder:text-slate-600 resize-none" placeholder="NQF Level 4, Current employer, etc." />
//       </div>
//     </div>
//   );

//   const renderStep4 = () => (
//     <div className="space-y-3">
//       <div className="bg-slate-800/30 border border-slate-700/50 rounded-xl overflow-hidden">
//         <table className="w-full">
//           <thead className="bg-slate-800/50 border-b border-slate-700/50">
//             <tr>
//               <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-400">Priority</th>
//               <th className="px-4 py-2.5 text-center text-xs font-semibold text-slate-400">Learnership</th>
//               <th className="px-4 py-2.5 text-center text-xs font-semibold text-slate-400">Apprenticeship</th>
//             </tr>
//           </thead>
//           <tbody>
//             {formData.programmeChoices.map((choice, idx) => (
//               <tr key={idx} className="border-b border-slate-700/30 last:border-0 hover:bg-slate-700/20 transition-colors">
//                 <td className="px-4 py-2.5">
//                   <div className="flex items-center gap-2">
//                     <div className="w-6 h-6 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center text-xs font-bold border border-blue-500/20">
//                       {choice.choice}
//                     </div>
//                     <span className="text-xs text-slate-300">Priority {choice.choice}</span>
//                   </div>
//                 </td>
//                 <td className="px-4 py-2.5 text-center">
//                   <input type="checkbox" checked={choice.learnership} onChange={(e) => handleProgrammeChoiceChange(idx, 'learnership', e.target.checked)} className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-blue-500 focus:ring-blue-500/30 cursor-pointer" />
//                 </td>
//                 <td className="px-4 py-2.5 text-center">
//                   <input type="checkbox" checked={choice.apprenticeship} onChange={(e) => handleProgrammeChoiceChange(idx, 'apprenticeship', e.target.checked)} className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-blue-500 focus:ring-blue-500/30 cursor-pointer" />
//                 </td>
//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//       <p className="text-xs text-slate-500 flex items-center gap-1">
//         <AlertCircle className="w-3 h-3" />
//         Select at least one option per choice.
//       </p>
//     </div>
//   );

//   const renderStep5 = () => (
//     <div className="space-y-3">
//       <div className="bg-gradient-to-br from-blue-900/20 to-slate-800/20 border border-blue-500/10 rounded-xl p-4">
//         <h4 className="flex items-center gap-2 text-sm font-semibold text-blue-300 mb-1">
//           <Award className="w-4 h-4" />
//           Motivation Statement
//         </h4>
//         <p className="text-xs text-slate-400 mb-3">Why should you be selected?</p>
//         <textarea name="selectionReasons" value={formData.selectionReasons} onChange={handleTextChange} rows={4} className="w-full px-3 py-2 bg-slate-800/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none text-sm text-slate-200 placeholder:text-slate-600 resize-none" placeholder="Explain your passion, skills, and why you're the ideal candidate..." />
//       </div>
//     </div>
//   );

//   const renderStep6 = () => (
//     <div className="space-y-4">
//       <div>
//         <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-300 mb-3">
//           <Upload className="w-4 h-4 text-blue-400" />
//           Required Documents
//         </h4>
//         <FileUploadArea 
//           uploadedFiles={uploadedFiles} 
//           onFileAdd={handleFileAdd} 
//           onFileRemove={handleFileRemove} 
//         />
//         <div className="mt-3 flex flex-wrap gap-2 text-[10px] text-slate-500">
//           <span className="bg-slate-800/50 px-2 py-1 rounded">✓ CV / Resume</span>
//           <span className="bg-slate-800/50 px-2 py-1 rounded">✓ Certified ID Copy</span>
//           <span className="bg-slate-800/50 px-2 py-1 rounded">✓ Qualification Certificates</span>
//         </div>
//       </div>
//     </div>
//   );

//   const renderStep7 = () => (
//     <div className="space-y-4">
//       <div className="flex items-start gap-3 p-3 bg-blue-500/5 border border-blue-500/10 rounded-xl">
//         <input type="checkbox" id="documentsAttached" checked={formData.documentsAttached} onChange={(e) => setFormData(prev => ({ ...prev, documentsAttached: e.target.checked }))} className="mt-0.5 w-4 h-4 rounded border-slate-600 bg-slate-700 text-blue-500 focus:ring-blue-500/30 cursor-pointer" />
//         <label htmlFor="documentsAttached" className="text-xs text-slate-300 cursor-pointer leading-relaxed">
//           I confirm that all required documents <span className="text-slate-200 font-medium">(CV, certified ID, qualifications)</span> have been uploaded correctly.
//         </label>
//       </div>

//       <div className="bg-amber-900/10 border-l-2 border-amber-500/50 rounded-r-xl p-3 space-y-1.5">
//         <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
//           <AlertCircle className="w-3.5 h-3.5" />
//           Important Notes
//         </p>
//         <ul className="space-y-1 text-xs text-slate-400">
//           {['Selections based on company criteria and availability.', 'Company decision is final.', 'Incomplete forms excluded.', 'Preference to non-beneficiaries of funded programmes.'].map((note, i) => (
//             <li key={i} className="flex items-start gap-1.5">
//               <span className="mt-1 w-1 h-1 rounded-full bg-amber-500/50 shrink-0" />
//               {note}
//             </li>
//           ))}
//         </ul>
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//         <InputField label="Signature (Full Name)" name="signature" value={formData.signature} onChange={handleTextChange} placeholder="Type your full name" required />
//         <div className="space-y-1">
//           <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Date <span className="text-red-400">*</span></label>
//           <input type="date" name="date" value={formData.date} onChange={handleTextChange} max={today} className="w-full px-3 py-2 bg-slate-800/50 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 outline-none text-sm text-slate-200 [color-scheme:dark]" />
//         </div>
//       </div>
//     </div>
//   );

//   const stepContent = [renderStep1, renderStep2, renderStep3, renderStep4, renderStep5, renderStep6, renderStep7];

//   return (
//     <>
//       <GoogleFonts />
//       <div className="min-h-screen bg-slate-950 text-slate-200">
//         {/* Hero with Three.js */}
//         <div className="relative bg-gradient-to-b from-slate-900 to-slate-950 overflow-hidden">
//           <ThreeBackground />
//           <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-950 z-[1]" />
          
//           <div className="relative z-10 max-w-3xl mx-auto px-4 py-10 text-center">
//             <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
//               <div className="inline-flex items-center gap-1.5 bg-blue-500/10 border border-blue-500/20 rounded-full px-3 py-1 text-xs font-medium text-blue-400 mb-4">
//                 <span className="relative flex h-1.5 w-1.5">
//                   <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
//                   <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
//                 </span>
//                 Now Open · 2026
//               </div>
//               <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2 text-white">
//                 Build Your Future
//               </h1>
//               <p className="text-sm text-slate-400 max-w-md mx-auto">
//                 Learnership & Apprenticeship Programme — Apply now for accredited qualifications.
//               </p>
//             </motion.div>
//           </div>
//         </div>

//         {/* Compact Form */}
//         <div className="max-w-2xl mx-auto px-4 -mt-4 relative z-10 pb-12">
//           <motion.div 
//             initial={{ opacity: 0, y: 15 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay: 0.2, duration: 0.4 }}
//             className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl shadow-black/50"
//           >
//             <div className="bg-slate-800/50 border-b border-slate-800 px-5 py-4 flex items-center justify-between">
//               <div>
//                 <h2 className="text-base font-bold text-white">Application Form</h2>
//                 <p className="text-xs text-slate-500 mt-0.5">Complete all sections accurately.</p>
//               </div>
//               <div className="flex items-center gap-1.5 text-xs text-slate-500 bg-slate-800 px-2.5 py-1 rounded-full border border-slate-700">
//                 <Sparkles className="w-3 h-3 text-blue-400" />
//                 {currentStep}/{STEPS.length}
//               </div>
//             </div>

//             <div className="p-5">
//               <ProgressBar currentStep={currentStep} totalSteps={STEPS.length} />

//               <form onSubmit={handleSubmit} className="min-h-[320px]">
//                 <AnimatePresence mode="wait" custom={direction}>
//                   <motion.div
//                     key={currentStep}
//                     custom={direction}
//                     variants={variants}
//                     initial="enter"
//                     animate="center"
//                     exit="exit"
//                     transition={{ duration: 0.25, ease: "easeInOut" }}
//                   >
//                     <div className="flex items-center gap-2 mb-4">
//                       <div className="p-1.5 bg-blue-500/10 rounded-lg text-blue-400 border border-blue-500/20">
//                         {STEPS[currentStep - 1].icon}
//                       </div>
//                       <div>
//                         <h3 className="text-sm font-bold text-white">{STEPS[currentStep - 1].title}</h3>
//                         <p className="text-xs text-slate-500">{STEPS[currentStep - 1].description}</p>
//                       </div>
//                     </div>

//                     {stepContent[currentStep - 1]()}

//                     <AnimatePresence>
//                       {submitStatus.message && (
//                         <motion.div
//                           initial={{ opacity: 0, y: 8 }}
//                           animate={{ opacity: 1, y: 0 }}
//                           exit={{ opacity: 0, y: -8 }}
//                           className={`mt-4 p-3 rounded-lg flex items-start gap-2 text-xs ${
//                             submitStatus.type === 'success' 
//                               ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
//                               : 'bg-red-500/10 text-red-400 border border-red-500/20'
//                           }`}
//                         >
//                           <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
//                           {submitStatus.message}
//                         </motion.div>
//                       )}
//                     </AnimatePresence>
//                   </motion.div>
//                 </AnimatePresence>

//                 <div className="flex items-center justify-between gap-3 mt-6 pt-4 border-t border-slate-800">
//                   <button
//                     type="button"
//                     onClick={prevStep}
//                     disabled={currentStep === 1}
//                     className={`flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-medium transition-all ${
//                       currentStep === 1 ? 'text-slate-700 cursor-not-allowed' : 'text-slate-400 hover:text-white hover:bg-slate-800'
//                     }`}
//                   >
//                     <ChevronLeft className="w-3.5 h-3.5" />
//                     Back
//                   </button>

//                   <div className="flex items-center gap-2">
//                     <button
//                       type="button"
//                       onClick={resetForm}
//                       className="flex items-center gap-1 px-3 py-2 text-slate-500 hover:text-slate-300 hover:bg-slate-800 rounded-lg text-xs font-medium transition-all"
//                     >
//                       <RotateCcw className="w-3 h-3" />
//                       Reset
//                     </button>

//                     {currentStep < STEPS.length ? (
//                       <motion.button
//                         type="button"
//                         whileTap={{ scale: 0.97 }}
//                         onClick={nextStep}
//                         className="flex items-center gap-1 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-lg text-xs font-semibold transition-all"
//                       >
//                         Next
//                         <ChevronRight className="w-3.5 h-3.5" />
//                       </motion.button>
//                     ) : (
//                       <motion.button
//                         type="submit"
//                         disabled={isSubmitting}
//                         whileTap={{ scale: 0.97 }}
//                         className="flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white px-5 py-2 rounded-lg text-xs font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
//                       >
//                         {isSubmitting ? (
//                           <>
//                             <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
//                               <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
//                               <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
//                             </svg>
//                             Submitting...
//                           </>
//                         ) : (
//                           <>
//                             <Send className="w-3.5 h-3.5" />
//                             Submit
//                           </>
//                         )}
//                       </motion.button>
//                     )}
//                   </div>
//                 </div>
//               </form>
//             </div>
//           </motion.div>

//           <p className="text-center text-[10px] text-slate-600 mt-4">
//             By submitting, you confirm the information is accurate and complete.
//           </p>
//         </div>
//       </div>
//     </>
//   );
// }







import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import { 
  ChevronRight, 
  ChevronLeft, 
  Check, 
  User, 
  GraduationCap, 
  Briefcase, 
  Target, 
  FileText, 
  AlertCircle,
  Sparkles,
  Send,
  RotateCcw,
  Shield,
  Phone,
  MapPin,
  BookOpen,
  Users,
  Award,
  Upload,
  File,
  X,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleDot,
  FileCheck,
  Trash2,
  Eye,
  Info,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { RECRUITMENT_API, getAxiosError } from './helper'

// --- Types ---
interface FormData {
  fullNames: string;
  idNumber: string;
  age: string;
  gender: string;
  physicalAddress: string;
  contactTelephone: string;
  alternativeContact: string;
  highestEducation: string;
  nextOfKin: string;
  nextOfKinRelationship: string;
  nextOfKinContact: string;
  currentInvolvement: string;
  currentInvolvementOther: string;
  qualificationCompanyDetails: string;
  programmeChoices: Array<{
    choice: string;
    learnership: boolean;
    apprenticeship: boolean;
  }>;
  selectionReasons: string;
  documentsAttached: boolean;
  signature: string;
  date: string;
}

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  file: File;
  status: 'uploading' | 'uploaded' | 'error';
  progress: number;
}

// --- Constants ---
const involvementOptions = [
  { value: 'Student', label: 'Student' },
  { value: 'Other training', label: 'Other Training' },
  { value: 'Employed', label: 'Employed' },
  { value: 'Unemployed', label: 'Unemployed' },
  { value: 'Other', label: 'Other' }
];

const educationLevels = [
  'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12 / Matric',
  'NC(V) Level 2-4', 'N1-N3', 'N4-N6', 'Certificate',
  'Diploma', 'Degree', 'Post Graduate', 'Other'
];

const initialFormData: FormData = {
  fullNames: '', idNumber: '', age: '', gender: '',
  physicalAddress: '', contactTelephone: '', alternativeContact: '',
  highestEducation: '', nextOfKin: '', nextOfKinRelationship: '',
  nextOfKinContact: '', currentInvolvement: '', currentInvolvementOther: '',
  qualificationCompanyDetails: '',
  programmeChoices: [
    { choice: '1', learnership: false, apprenticeship: false },
    { choice: '2', learnership: false, apprenticeship: false },
    { choice: '3', learnership: false, apprenticeship: false }
  ],
  selectionReasons: '', documentsAttached: false,
  signature: '', date: ''
};

const ALLOWED_FILE_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
  'image/jpg'
];
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_FILES = 5;

// --- Google Fonts ---
const GoogleFonts = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
    * { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    ::-webkit-scrollbar { width: 4px; height: 4px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
    ::-webkit-scrollbar-thumb:hover { background: #475569; }
  `}</style>
);

// --- Three.js Background ---
const ThreeBackground = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const frameIdRef = useRef<number>(0);

  useEffect(() => {
    if (!mountRef.current) return;
    const mount = mountRef.current;
    const width = mount.offsetWidth;
    const height = mount.offsetHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 30;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const particleCount = 60;
    const positions = new Float32Array(particleCount * 3);
    const velocities: { x: number; y: number; z: number }[] = [];
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 60;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 40;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 30;
      velocities.push({
        x: (Math.random() - 0.5) * 0.012,
        y: (Math.random() - 0.5) * 0.012,
        z: (Math.random() - 0.5) * 0.006
      });
      const brightness = 0.25 + Math.random() * 0.35;
      colors[i * 3] = brightness;
      colors[i * 3 + 1] = brightness;
      colors[i * 3 + 2] = brightness + 0.08;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.2,
      vertexColors: true,
      transparent: true,
      opacity: 0.5,
      sizeAttenuation: true
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    const lineMaterial = new THREE.LineBasicMaterial({
      color: 0x1e293b,
      transparent: true,
      opacity: 0.08
    });

    const lineGeometry = new THREE.BufferGeometry();
    const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
    scene.add(lines);

    const mouse = { x: 0, y: 0 };
    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove);

    const animate = () => {
      frameIdRef.current = requestAnimationFrame(animate);
      const posArray = geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        posArray[i * 3] += velocities[i].x;
        posArray[i * 3 + 1] += velocities[i].y;
        posArray[i * 3 + 2] += velocities[i].z;
        if (Math.abs(posArray[i * 3]) > 30) velocities[i].x *= -1;
        if (Math.abs(posArray[i * 3 + 1]) > 20) velocities[i].y *= -1;
        if (Math.abs(posArray[i * 3 + 2]) > 15) velocities[i].z *= -1;
        posArray[i * 3] += mouse.x * 0.0006;
        posArray[i * 3 + 1] += mouse.y * 0.0006;
      }
      geometry.attributes.position.needsUpdate = true;

      const linePositions: number[] = [];
      const maxDistance = 8;
      for (let i = 0; i < particleCount; i++) {
        for (let j = i + 1; j < particleCount; j++) {
          const dx = posArray[i * 3] - posArray[j * 3];
          const dy = posArray[i * 3 + 1] - posArray[j * 3 + 1];
          const dz = posArray[i * 3 + 2] - posArray[j * 3 + 2];
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (dist < maxDistance) {
            linePositions.push(
              posArray[i * 3], posArray[i * 3 + 1], posArray[i * 3 + 2],
              posArray[j * 3], posArray[j * 3 + 1], posArray[j * 3 + 2]
            );
          }
        }
      }
      lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
      particles.rotation.y += 0.00015;
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!mount) return;
      const w = mount.offsetWidth;
      const h = mount.offsetHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameIdRef.current);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      geometry.dispose();
      material.dispose();
      lineGeometry.dispose();
      lineMaterial.dispose();
      if (mount.contains(renderer.domElement)) mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} className="absolute inset-0 w-full h-full z-0 pointer-events-none" />;
};

// --- Components ---

const SectionLabel = ({ children, icon: Icon }: { children: React.ReactNode; icon?: any }) => (
  <div className="flex items-center gap-1.5 mb-3">
    {Icon && <Icon className="w-3 h-3 text-slate-500" />}
    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-[0.15em]">{children}</span>
    <div className="flex-1 h-px bg-slate-800/50 ml-2" />
  </div>
);

const Input = ({ label, name, value, onChange, type = 'text', placeholder = '', required = false, icon: Icon }: any) => (
  <div className="space-y-1">
    <label className="flex items-center gap-1 text-[10px] font-medium text-slate-400">
      {Icon && <Icon className="w-2.5 h-2.5 text-slate-600" />}
      {label}
      {required && <span className="text-red-500/80">*</span>}
    </label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      className="w-full px-2.5 py-1.5 bg-slate-900/60 border border-slate-800 rounded-md focus:ring-1 focus:ring-blue-500/40 focus:border-blue-500/60 transition-all outline-none text-[11px] text-slate-200 placeholder:text-slate-700"
    />
  </div>
);

const Select = ({ label, name, value, onChange, options, required = false }: any) => (
  <div className="space-y-1">
    <label className="text-[10px] font-medium text-slate-400">
      {label}
      {required && <span className="text-red-500/80">*</span>}
    </label>
    <div className="relative">
      <select
        name={name}
        value={value}
        onChange={onChange}
        className="w-full px-2.5 py-1.5 bg-slate-900/60 border border-slate-800 rounded-md focus:ring-1 focus:ring-blue-500/40 focus:border-blue-500/60 transition-all outline-none text-[11px] text-slate-200 appearance-none cursor-pointer pr-7"
      >
        <option value="" className="bg-slate-900">Select</option>
        {options.map((opt: any) => (
          <option key={opt.value || opt} value={opt.value || opt} className="bg-slate-900">
            {opt.label || opt}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-600 pointer-events-none" />
    </div>
  </div>
);

const TextArea = ({ label, name, value, onChange, placeholder = '', rows = 3 }: any) => (
  <div className="space-y-1">
    <label className="text-[10px] font-medium text-slate-400">{label}</label>
    <textarea
      name={name}
      value={value}
      onChange={onChange}
      rows={rows}
      placeholder={placeholder}
      className="w-full px-2.5 py-1.5 bg-slate-900/60 border border-slate-800 rounded-md focus:ring-1 focus:ring-blue-500/40 focus:border-blue-500/60 transition-all outline-none text-[11px] text-slate-200 placeholder:text-slate-700 resize-none"
    />
  </div>
);

// File Upload
const FileUploadArea = ({ uploadedFiles, onFileAdd, onFileRemove }: any) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    onFileAdd(Array.from(e.dataTransfer.files));
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  return (
    <div className="space-y-2">
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border border-dashed rounded-lg p-3 text-center cursor-pointer transition-all ${
          isDragging ? 'border-blue-500/60 bg-blue-500/5' : 'border-slate-700/60 bg-slate-900/30 hover:border-slate-600 hover:bg-slate-800/20'
        }`}
      >
        <input ref={fileInputRef} type="file" multiple accept={ALLOWED_FILE_TYPES.join(',')} onChange={(e) => onFileAdd(Array.from(e.target.files || []))} className="hidden" />
        <Upload className="w-4 h-4 text-slate-600 mx-auto mb-1" />
        <p className="text-[10px] text-slate-500">Drop files or click to browse</p>
        <p className="text-[9px] text-slate-600 mt-0.5">PDF, Word, Images · Max 5MB</p>
      </div>

      {uploadedFiles.length > 0 && (
        <div className="space-y-1 max-h-32 overflow-y-auto">
          {uploadedFiles.map((file: any) => (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              className="flex items-center justify-between p-1.5 bg-slate-900/40 border border-slate-800/60 rounded-md"
            >
              <div className="flex items-center gap-1.5 min-w-0">
                <FileCheck className="w-3 h-3 text-emerald-500/70 shrink-0" />
                <div className="min-w-0">
                  <p className="text-[10px] text-slate-300 truncate">{file.name}</p>
                  <p className="text-[9px] text-slate-600">{formatSize(file.size)}</p>
                </div>
              </div>
              <button type="button" onClick={() => onFileRemove(file.id)} className="p-0.5 hover:bg-slate-800 rounded transition-colors shrink-0">
                <X className="w-3 h-3 text-slate-500 hover:text-red-400" />
              </button>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

// --- Main ---
export default function RecruitmentLanding() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{ type: 'success' | 'error' | ''; message: string }>({ type: '', message: '' });
  const [direction, setDirection] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  const today = new Date().toISOString().split('T')[0];
  const totalSteps = 7;

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleInvolvementChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      currentInvolvement: value,
      currentInvolvementOther: value === 'Other' ? prev.currentInvolvementOther : ''
    }));
  };

  const handleProgrammeChoiceChange = (index: number, field: 'learnership' | 'apprenticeship', checked: boolean) => {
    const updatedChoices = [...formData.programmeChoices];
    updatedChoices[index] = { ...updatedChoices[index], [field]: checked };
    setFormData(prev => ({ ...prev, programmeChoices: updatedChoices }));
  };

  const handleFileAdd = (newFiles: File[]) => {
    const validFiles: UploadedFile[] = [];
    const errors: string[] = [];

    for (const file of newFiles) {
      if (!ALLOWED_FILE_TYPES.includes(file.type)) {
        errors.push(`${file.name}: Invalid type`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        errors.push(`${file.name}: Too large`);
        continue;
      }
      if (uploadedFiles.length + validFiles.length >= MAX_FILES) {
        errors.push(`Max ${MAX_FILES} files`);
        break;
      }
      validFiles.push({
        id: `${Date.now()}-${Math.random()}-${file.name}`,
        name: file.name,
        size: file.size,
        type: file.type,
        file: file,
        status: 'uploaded',
        progress: 100
      });
    }

    if (errors.length > 0) {
      setSubmitStatus({ type: 'error', message: errors.slice(0, 2).join('; ') });
      setTimeout(() => setSubmitStatus({ type: '', message: '' }), 3000);
    }
    setUploadedFiles(prev => [...prev, ...validFiles]);
  };

  const handleFileRemove = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id));
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        if (!formData.fullNames.trim()) { setSubmitStatus({ type: 'error', message: 'Full names required.' }); return false; }
        if (!formData.idNumber.trim()) { setSubmitStatus({ type: 'error', message: 'ID number required.' }); return false; }
        break;
      case 2:
        if (!formData.contactTelephone.trim()) { setSubmitStatus({ type: 'error', message: 'Contact telephone required.' }); return false; }
        break;
      case 5:
        if (!formData.selectionReasons.trim()) { setSubmitStatus({ type: 'error', message: 'Motivation statement required.' }); return false; }
        break;
      case 6:
        if (uploadedFiles.length === 0) { setSubmitStatus({ type: 'error', message: 'Please attach required documents.' }); return false; }
        break;
      case 7:
        if (!formData.documentsAttached) { setSubmitStatus({ type: 'error', message: 'Please confirm document attachment.' }); return false; }
        if (!formData.signature.trim()) { setSubmitStatus({ type: 'error', message: 'Signature required.' }); return false; }
        if (!formData.date) { setSubmitStatus({ type: 'error', message: 'Date required.' }); return false; }
        break;
    }
    setSubmitStatus({ type: '', message: '' });
    return true;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCompletedSteps(prev => new Set([...prev, currentStep]));
      setDirection(1);
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
    }
  };

  const prevStep = () => {
    setDirection(-1);
    setCurrentStep(prev => Math.max(prev - 1, 1));
    setSubmitStatus({ type: '', message: '' });
  };

  const goToStep = (step: number) => {
    if (step < currentStep || completedSteps.has(step - 1) || step === 1) {
      setDirection(step > currentStep ? 1 : -1);
      setCurrentStep(step);
      setSubmitStatus({ type: '', message: '' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(currentStep)) return;

    setIsSubmitting(true);
    setSubmitStatus({ type: '', message: '' });

    try {
      const submitFormData = new FormData();
      const cleanFormData = {
        fullNames: formData.fullNames,
        idNumber: formData.idNumber,
        age: formData.age,
        gender: formData.gender,
        physicalAddress: formData.physicalAddress,
        contactTelephone: formData.contactTelephone,
        alternativeContact: formData.alternativeContact,
        highestEducation: formData.highestEducation,
        nextOfKin: formData.nextOfKin,
        nextOfKinRelationship: formData.nextOfKinRelationship,
        nextOfKinContact: formData.nextOfKinContact,
        currentInvolvement: formData.currentInvolvement,
        currentInvolvementOther: formData.currentInvolvementOther,
        qualificationCompanyDetails: formData.qualificationCompanyDetails,
        programmeChoices: formData.programmeChoices,
        selectionReasons: formData.selectionReasons,
        signature: formData.signature,
        date: formData.date
      };
      
      submitFormData.append('formData', JSON.stringify(cleanFormData));
      uploadedFiles.forEach((file) => submitFormData.append('documents', file.file));

      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      if (currentUser?._id) {
        submitFormData.append('owner', currentUser._id);
        submitFormData.append('editor', currentUser._id);
      }
    
      await RECRUITMENT_API.submitApplication(submitFormData);
        
      setSubmitStatus({ type: 'success', message: 'Application submitted successfully!' });
      setTimeout(() => {
        setFormData(initialFormData);
        setUploadedFiles([]);
        setCurrentStep(1);
        setCompletedSteps(new Set());
      }, 3000);
    } catch (error: any) {
      setSubmitStatus({ type: 'error', message: error?.message || 'Submission failed.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setUploadedFiles([]);
    setCurrentStep(1);
    setCompletedSteps(new Set());
    setSubmitStatus({ type: '', message: '' });
  };

  const variants = {
    enter: (direction: number) => ({ x: direction > 0 ? 20 : -20, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (direction: number) => ({ x: direction < 0 ? 20 : -20, opacity: 0 })
  };

  // Step content
  const renderStep1 = () => (
    <div className="space-y-3">
      <SectionLabel icon={User}>Personal Details</SectionLabel>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        <Input label="Full Names" name="fullNames" value={formData.fullNames} onChange={handleTextChange} placeholder="Thabo M. Nkosi" required icon={User} />
        <Input label="ID Number" name="idNumber" value={formData.idNumber} onChange={handleTextChange} placeholder="000000 0000 000" required icon={Shield} />
        <Input label="Age" name="age" type="number" value={formData.age} onChange={handleTextChange} placeholder="24" />
        <Select label="Gender" name="gender" value={formData.gender} onChange={handleTextChange} options={['Male', 'Female', 'Non-binary', 'Prefer not to say']} />
      </div>
      <Input label="Physical Address" name="physicalAddress" value={formData.physicalAddress} onChange={handleTextChange} placeholder="Street, suburb, city, postal code" icon={MapPin} />
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-3">
      <SectionLabel icon={Phone}>Contact & Education</SectionLabel>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
        <Input label="Telephone" name="contactTelephone" type="tel" value={formData.contactTelephone} onChange={handleTextChange} placeholder="082 123 4567" required icon={Phone} />
        <Input label="Alternative" name="alternativeContact" type="tel" value={formData.alternativeContact} onChange={handleTextChange} placeholder="Optional" />
        <Select label="Education" name="highestEducation" value={formData.highestEducation} onChange={handleTextChange} options={educationLevels} />
      </div>
      <div className="bg-slate-900/40 border border-slate-800/50 rounded-lg p-2.5 space-y-2">
        <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">Next of Kin</span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <input type="text" name="nextOfKin" value={formData.nextOfKin} onChange={handleTextChange} placeholder="Full name" className="px-2.5 py-1.5 bg-slate-900/60 border border-slate-800 rounded-md focus:ring-1 focus:ring-blue-500/40 focus:border-blue-500/60 outline-none text-[11px] text-slate-200 placeholder:text-slate-700" />
          <input type="text" name="nextOfKinRelationship" value={formData.nextOfKinRelationship} onChange={handleTextChange} placeholder="Relationship" className="px-2.5 py-1.5 bg-slate-900/60 border border-slate-800 rounded-md focus:ring-1 focus:ring-blue-500/40 focus:border-blue-500/60 outline-none text-[11px] text-slate-200 placeholder:text-slate-700" />
          <input type="tel" name="nextOfKinContact" value={formData.nextOfKinContact} onChange={handleTextChange} placeholder="Contact" className="px-2.5 py-1.5 bg-slate-900/60 border border-slate-800 rounded-md focus:ring-1 focus:ring-blue-500/40 focus:border-blue-500/60 outline-none text-[11px] text-slate-200 placeholder:text-slate-700" />
        </div>
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-3">
      <SectionLabel icon={Briefcase}>Current Status</SectionLabel>
      <div className="flex flex-wrap gap-1.5">
        {involvementOptions.map(opt => (
          <motion.button
            key={opt.value}
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => handleInvolvementChange(opt.value)}
            className={`px-3 py-1.5 rounded-md border text-[10px] font-medium transition-all ${
              formData.currentInvolvement === opt.value
                ? 'border-blue-500/50 bg-blue-500/10 text-blue-400'
                : 'border-slate-800 bg-slate-900/40 text-slate-500 hover:border-slate-700 hover:text-slate-400'
            }`}
          >
            {opt.label}
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {formData.currentInvolvement === 'Other' && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <Input label="Specify" name="currentInvolvementOther" value={formData.currentInvolvementOther} onChange={handleTextChange} placeholder="Describe your involvement" />
          </motion.div>
        )}
      </AnimatePresence>
      <TextArea label="Qualification / Company Details" name="qualificationCompanyDetails" value={formData.qualificationCompanyDetails} onChange={handleTextChange} placeholder="NQF Level 4, Current employer, etc." rows={2} />
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-3">
      <SectionLabel icon={Target}>Programme Preferences</SectionLabel>
      <div className="bg-slate-900/40 border border-slate-800/50 rounded-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-800/30 border-b border-slate-800/50">
            <tr>
              <th className="px-3 py-2 text-left text-[9px] font-semibold text-slate-500 uppercase tracking-wider">Priority</th>
              <th className="px-3 py-2 text-center text-[9px] font-semibold text-slate-500 uppercase tracking-wider">Learnership</th>
              <th className="px-3 py-2 text-center text-[9px] font-semibold text-slate-500 uppercase tracking-wider">Apprenticeship</th>
            </tr>
          </thead>
          <tbody>
            {formData.programmeChoices.map((choice, idx) => (
              <tr key={idx} className="border-b border-slate-800/30 last:border-0 hover:bg-slate-800/10 transition-colors">
                <td className="px-3 py-2">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center text-[10px] font-bold border border-blue-500/20">
                      {choice.choice}
                    </div>
                    <span className="text-[11px] text-slate-400">Priority {choice.choice}</span>
                  </div>
                </td>
                <td className="px-3 py-2 text-center">
                  <input type="checkbox" checked={choice.learnership} onChange={(e) => handleProgrammeChoiceChange(idx, 'learnership', e.target.checked)} className="w-3.5 h-3.5 rounded border-slate-700 bg-slate-800 text-blue-500 focus:ring-blue-500/30 cursor-pointer" />
                </td>
                <td className="px-3 py-2 text-center">
                  <input type="checkbox" checked={choice.apprenticeship} onChange={(e) => handleProgrammeChoiceChange(idx, 'apprenticeship', e.target.checked)} className="w-3.5 h-3.5 rounded border-slate-700 bg-slate-800 text-blue-500 focus:ring-blue-500/30 cursor-pointer" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[9px] text-slate-600 flex items-center gap-1">
        <Info className="w-2.5 h-2.5" />
        Select at least one option per choice.
      </p>
    </div>
  );

  const renderStep5 = () => (
    <div className="space-y-3">
      <SectionLabel icon={FileText}>Motivation</SectionLabel>
      <TextArea label="Why should you be selected?" name="selectionReasons" value={formData.selectionReasons} onChange={handleTextChange} placeholder="Explain your passion, skills, and why you're the ideal candidate..." rows={5} />
    </div>
  );

  const renderStep6 = () => (
    <div className="space-y-3">
      <SectionLabel icon={Upload}>Document Upload</SectionLabel>
      <FileUploadArea uploadedFiles={uploadedFiles} onFileAdd={handleFileAdd} onFileRemove={handleFileRemove} />
      <div className="flex flex-wrap gap-1">
        {['CV / Resume', 'Certified ID', 'Qualifications'].map(tag => (
          <span key={tag} className="text-[9px] text-slate-600 bg-slate-900/60 px-2 py-0.5 rounded border border-slate-800/50">✓ {tag}</span>
        ))}
      </div>
    </div>
  );

  const renderStep7 = () => (
    <div className="space-y-3">
      <SectionLabel icon={Shield}>Declaration</SectionLabel>
      <label className="flex items-start gap-2 p-2 bg-slate-900/40 border border-slate-800/50 rounded-lg cursor-pointer hover:border-slate-700/60 transition-colors">
        <input type="checkbox" checked={formData.documentsAttached} onChange={(e) => setFormData(prev => ({ ...prev, documentsAttached: e.target.checked }))} className="mt-0.5 w-3.5 h-3.5 rounded border-slate-700 bg-slate-800 text-blue-500 focus:ring-blue-500/30 cursor-pointer" />
        <span className="text-[10px] text-slate-400 leading-relaxed">
          I confirm all required documents <span className="text-slate-300">(CV, certified ID, qualifications)</span> are uploaded correctly.
        </span>
      </label>

      <div className="bg-amber-500/5 border-l-2 border-amber-500/30 rounded-r-lg p-2.5 space-y-1">
        <p className="text-[9px] font-semibold text-amber-500/80 uppercase tracking-wider">Important</p>
        <ul className="space-y-0.5">
          {['Selections based on criteria and availability.', 'Decision is final.', 'Incomplete forms excluded.', 'Preference to non-beneficiaries.'].map((note, i) => (
            <li key={i} className="flex items-start gap-1.5 text-[9px] text-slate-500">
              <span className="mt-1 w-0.5 h-0.5 rounded-full bg-amber-500/40 shrink-0" />
              {note}
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <Input label="Signature (Full Name)" name="signature" value={formData.signature} onChange={handleTextChange} placeholder="Type your full name" required />
        <div className="space-y-1">
          <label className="text-[10px] font-medium text-slate-400">Date <span className="text-red-500/80">*</span></label>
          <input type="date" name="date" value={formData.date} onChange={handleTextChange} max={today} className="w-full px-2.5 py-1.5 bg-slate-900/60 border border-slate-800 rounded-md focus:ring-1 focus:ring-blue-500/40 focus:border-blue-500/60 outline-none text-[11px] text-slate-200 [color-scheme:dark]" />
        </div>
      </div>
    </div>
  );

  const stepContent = [renderStep1, renderStep2, renderStep3, renderStep4, renderStep5, renderStep6, renderStep7];

  const stepLabels = [
    { icon: User, label: 'Personal' },
    { icon: Phone, label: 'Contact' },
    { icon: Briefcase, label: 'Status' },
    { icon: Target, label: 'Choices' },
    { icon: FileText, label: 'Motivation' },
    { icon: Upload, label: 'Upload' },
    { icon: Shield, label: 'Declare' }
  ];

  return (
    <>
      <GoogleFonts />
      <div className="min-h-screen bg-slate-950 text-slate-300 flex flex-col lg:flex-row">
        
        {/* Left Panel - Hero & Navigation (full height on desktop) */}
        <div className="relative lg:w-80 xl:w-96 lg:min-h-screen lg:sticky lg:top-0 flex-shrink-0 overflow-hidden">
          <ThreeBackground />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900/90 via-slate-900/95 to-slate-950 z-[1]" />
          
          <div className="relative z-10 p-4 lg:p-6 lg:h-full flex flex-col">
            {/* Badge */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-2.5 py-1 w-fit mb-4"
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
              </span>
              <span className="text-[9px] font-semibold text-emerald-400 uppercase tracking-wider">Now Open · 2026</span>
            </motion.div>

            {/* Title */}
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <h1 className="text-xl lg:text-2xl font-bold text-white tracking-tight leading-tight">
                Build Your<br />Future With Us
              </h1>
              <p className="text-[10px] text-slate-500 mt-2 leading-relaxed max-w-[200px]">
                Learnership & Apprenticeship Programme. Apply now for accredited qualifications.
              </p>
            </motion.div>

            {/* Step Navigation - Desktop */}
            <div className="hidden lg:flex flex-col gap-1 mt-8 flex-1">
              {stepLabels.map((step, idx) => {
                const stepNum = idx + 1;
                const isActive = stepNum === currentStep;
                const isCompleted = completedSteps.has(stepNum);
                const isClickable = stepNum < currentStep || completedSteps.has(stepNum - 1) || stepNum === 1;
                const StepIcon = step.icon;

                return (
                  <motion.button
                    key={stepNum}
                    whileTap={isClickable ? { scale: 0.98 } : {}}
                    onClick={() => isClickable && goToStep(stepNum)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left transition-all ${
                      isActive 
                        ? 'bg-blue-500/10 border border-blue-500/20' 
                        : isCompleted
                        ? 'hover:bg-slate-800/40 border border-transparent'
                        : 'opacity-40 border border-transparent cursor-default'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold border ${
                      isActive 
                        ? 'bg-blue-500 text-white border-blue-500' 
                        : isCompleted
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                        : 'bg-slate-800 text-slate-600 border-slate-700'
                    }`}>
                      {isCompleted ? <Check className="w-2.5 h-2.5" /> : stepNum}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className={`text-[10px] font-semibold ${isActive ? 'text-blue-400' : isCompleted ? 'text-slate-300' : 'text-slate-600'}`}>
                        {step.label}
                      </div>
                    </div>
                    {isActive && <div className="w-1 h-1 rounded-full bg-blue-400" />}
                  </motion.button>
                );
              })}
            </div>

            {/* Progress bar - mobile */}
            <div className="lg:hidden mt-4">
              <div className="flex items-center gap-1 mb-1.5">
                <span className="text-[9px] text-slate-500 font-medium">Step {currentStep} of {totalSteps}</span>
                <span className="flex-1" />
                <span className="text-[9px] text-slate-600">{Math.round(((currentStep - 1) / (totalSteps - 1)) * 100)}%</span>
              </div>
              <div className="h-0.5 bg-slate-800 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
                  transition={{ duration: 0.4 }}
                />
              </div>
            </div>

            {/* Footer info */}
            <div className="hidden lg:block mt-auto pt-6 border-t border-slate-800/50">
              <p className="text-[9px] text-slate-600 leading-relaxed">
                All information is securely stored and processed in accordance with POPIA regulations.
              </p>
            </div>
          </div>
        </div>

        {/* Right Panel - Form */}
        <div className="flex-1 min-w-0">
          <div className="max-w-4xl mx-auto p-4 lg:p-8">
            
            {/* Mobile step dots */}
            <div className="lg:hidden flex items-center gap-1 mb-4 overflow-x-auto pb-1">
              {stepLabels.map((step, idx) => {
                const stepNum = idx + 1;
                const isActive = stepNum === currentStep;
                const isCompleted = completedSteps.has(stepNum);
                return (
                  <button
                    key={stepNum}
                    onClick={() => goToStep(stepNum)}
                    className={`flex items-center gap-1 px-2 py-1 rounded-full text-[9px] font-medium whitespace-nowrap transition-all ${
                      isActive ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                      isCompleted ? 'bg-emerald-500/5 text-emerald-400/60 border border-emerald-500/10' :
                      'text-slate-600 border border-slate-800'
                    }`}
                  >
                    {isCompleted ? <Check className="w-2.5 h-2.5" /> : <step.icon className="w-2.5 h-2.5" />}
                    {step.label}
                  </button>
                );
              })}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-slate-900/40 border border-slate-800/60 rounded-xl overflow-hidden backdrop-blur-sm"
            >
              {/* Form header */}
              <div className="px-4 py-3 border-b border-slate-800/50 flex items-center justify-between">
                <div>
                  <h2 className="text-xs font-bold text-white">{stepLabels[currentStep - 1].label}</h2>
                  <p className="text-[9px] text-slate-500 mt-0.5">Complete all fields marked with *</p>
                </div>
                <div className="flex items-center gap-1 text-[9px] text-slate-600 bg-slate-800/50 px-2 py-1 rounded-md border border-slate-800">
                  <Sparkles className="w-2.5 h-2.5 text-blue-400" />
                  {currentStep}/{totalSteps}
                </div>
              </div>

              {/* Form content */}
              <form onSubmit={handleSubmit} className="p-4">
                <AnimatePresence mode="wait" custom={direction}>
                  <motion.div
                    key={currentStep}
                    custom={direction}
                    variants={variants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.2, ease: "easeInOut" }}
                  >
                    {stepContent[currentStep - 1]()}

                    <AnimatePresence>
                      {submitStatus.message && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          className={`mt-3 p-2.5 rounded-md flex items-start gap-2 text-[10px] ${
                            submitStatus.type === 'success' 
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                              : 'bg-red-500/10 text-red-400 border border-red-500/20'
                          }`}
                        >
                          <AlertCircle className="w-3 h-3 shrink-0 mt-0.5" />
                          {submitStatus.message}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </AnimatePresence>

                {/* Navigation */}
                <div className="flex items-center justify-between gap-3 mt-5 pt-4 border-t border-slate-800/40">
                  <button
                    type="button"
                    onClick={prevStep}
                    disabled={currentStep === 1}
                    className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-[10px] font-medium transition-all ${
                      currentStep === 1 ? 'text-slate-700 cursor-not-allowed' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                    }`}
                  >
                    <ChevronLeft className="w-3 h-3" />
                    Back
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="flex items-center gap-1 px-2.5 py-1.5 text-slate-500 hover:text-slate-300 hover:bg-slate-800/40 rounded-md text-[10px] font-medium transition-all"
                    >
                      <RotateCcw className="w-2.5 h-2.5" />
                      Reset
                    </button>

                    {currentStep < totalSteps ? (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.97 }}
                        onClick={nextStep}
                        className="flex items-center gap-1 bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-md text-[10px] font-semibold transition-all shadow-lg shadow-blue-900/20"
                      >
                        Continue
                        <ArrowRight className="w-3 h-3" />
                      </motion.button>
                    ) : (
                      <motion.button
                        type="submit"
                        disabled={isSubmitting}
                        whileTap={{ scale: 0.97 }}
                        className="flex items-center gap-1.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white px-4 py-1.5 rounded-md text-[10px] font-semibold transition-all shadow-lg shadow-blue-900/20 disabled:opacity-50"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="w-3 h-3 animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            <Send className="w-3 h-3" />
                            Submit
                          </>
                        )}
                      </motion.button>
                    )}
                  </div>
                </div>
              </form>
            </motion.div>

            <p className="text-center text-[9px] text-slate-700 mt-3">
              By submitting, you confirm the information is accurate and complete.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}