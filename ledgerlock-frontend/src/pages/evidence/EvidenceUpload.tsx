// import { useState } from 'react';
// import { DashboardLayout } from '@/components/layout/DashboardLayout';
// import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { Label } from '@/components/ui/label';
// import { Textarea } from '@/components/ui/textarea';
// import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
// import { Progress } from '@/components/ui/progress';
// import { Badge } from '@/components/ui/badge';
// import { useDropzone } from 'react-dropzone';
// import { Upload, FileText, X, CheckCircle2 } from 'lucide-react';
// import { toast } from 'sonner';

// const EvidenceUpload = () => {
//   const [step, setStep] = useState(1);
//   const [files, setFiles] = useState<File[]>([]);
//   const [isUploading, setIsUploading] = useState(false);
//   const [uploadProgress, setUploadProgress] = useState(0);

//   const { getRootProps, getInputProps, isDragActive } = useDropzone({
//     onDrop: (acceptedFiles) => {
//       setFiles((prev) => [...prev, ...acceptedFiles]);
//       toast.success(`${acceptedFiles.length} file(s) added`);
//     },
//     maxSize: 2 * 1024 * 1024 * 1024, // 2GB
//   });

//   const removeFile = (index: number) => {
//     setFiles((prev) => prev.filter((_, i) => i !== index));
//   };

//   const formatFileSize = (bytes: number) => {
//     if (bytes === 0) return '0 Bytes';
//     const k = 1024;
//     const sizes = ['Bytes', 'KB', 'MB', 'GB'];
//     const i = Math.floor(Math.log(bytes) / Math.log(k));
//     return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
//   };

//   const handleSubmit = () => {
//     setIsUploading(true);
//     setUploadProgress(0);

//     // Simulate upload progress
//     const interval = setInterval(() => {
//       setUploadProgress((prev) => {
//         if (prev >= 100) {
//           clearInterval(interval);
//           setIsUploading(false);
//           setStep(5);
//           toast.success('Evidence uploaded and verified on blockchain!');
//           return 100;
//         }
//         return prev + 10;
//       });
//     }, 300);
//   };

//   return (
//     <DashboardLayout>
//       <div className="max-w-4xl mx-auto space-y-6">
//         <div>
//           <h1 className="text-3xl font-bold">Upload Evidence</h1>
//           <p className="text-muted-foreground">Secure blockchain-verified evidence management</p>
//         </div>

//         {/* Progress Steps */}
//         <Card>
//           <CardContent className="pt-6">
//             <div className="flex justify-between mb-8">
//               {[1, 2, 3, 4, 5].map((s) => (
//                 <div key={s} className="flex flex-col items-center flex-1">
//                   <div
//                     className={`w-10 h-10 rounded-full flex items-center justify-center ${
//                       s <= step ? 'bg-success text-success-foreground' : 'bg-muted'
//                     }`}
//                   >
//                     {s < step ? <CheckCircle2 className="h-5 w-5" /> : s}
//                   </div>
//                   <span className="text-xs mt-2 text-muted-foreground">
//                     {s === 1 && 'Case'}
//                     {s === 2 && 'Details'}
//                     {s === 3 && 'Upload'}
//                     {s === 4 && 'Review'}
//                     {s === 5 && 'Submit'}
//                   </span>
//                 </div>
//               ))}
//             </div>
//           </CardContent>
//         </Card>

//         {/* Step 1: Case Selection */}
//         {step === 1 && (
//           <Card>
//             <CardHeader>
//               <CardTitle>Step 1: Case Selection</CardTitle>
//               <CardDescription>Select or create a case for this evidence</CardDescription>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <div>
//                 <Label htmlFor="caseNumber">Case Number</Label>
//                 <Input id="caseNumber" placeholder="CASE-2025-XXX" />
//               </div>
//               <div>
//                 <Label htmlFor="clientName">Client Name</Label>
//                 <Input id="clientName" placeholder="Enter client name" />
//               </div>
//               <Button onClick={() => setStep(2)}>Next</Button>
//             </CardContent>
//           </Card>
//         )}

//         {/* Step 2: Details */}
//         {step === 2 && (
//           <Card>
//             <CardHeader>
//               <CardTitle>Step 2: Evidence Details</CardTitle>
//               <CardDescription>Provide details about the evidence</CardDescription>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <div>
//                 <Label htmlFor="description">Description</Label>
//                 <Textarea
//                   id="description"
//                   placeholder="Detailed description of the evidence..."
//                   rows={4}
//                 />
//               </div>
//               <div>
//                 <Label htmlFor="tags">Tags (comma-separated)</Label>
//                 <Input id="tags" placeholder="financial, contract, email" />
//               </div>
//               <div>
//                 <Label>Sensitivity Level</Label>
//                 <RadioGroup defaultValue="internal">
//                   <div className="flex items-center space-x-2">
//                     <RadioGroupItem value="public" id="public" />
//                     <Label htmlFor="public">Public</Label>
//                   </div>
//                   <div className="flex items-center space-x-2">
//                     <RadioGroupItem value="internal" id="internal" />
//                     <Label htmlFor="internal">Internal</Label>
//                   </div>
//                   <div className="flex items-center space-x-2">
//                     <RadioGroupItem value="classified" id="classified" />
//                     <Label htmlFor="classified">Classified</Label>
//                   </div>
//                 </RadioGroup>
//               </div>
//               <div className="flex gap-2">
//                 <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
//                 <Button onClick={() => setStep(3)}>Next</Button>
//               </div>
//             </CardContent>
//           </Card>
//         )}

//         {/* Step 3: File Upload */}
//         {step === 3 && (
//           <Card>
//             <CardHeader>
//               <CardTitle>Step 3: Upload Files</CardTitle>
//               <CardDescription>
//                 Drag and drop files or click to browse. Max 2GB per file, 10GB total.
//               </CardDescription>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <div
//                 {...getRootProps()}
//                 className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
//                   isDragActive ? 'border-success bg-success/10' : 'border-border hover:border-success/50'
//                 }`}
//               >
//                 <input {...getInputProps()} />
//                 <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
//                 <p className="text-lg font-medium">
//                   {isDragActive ? 'Drop files here' : 'Drag & drop files here'}
//                 </p>
//                 <p className="text-sm text-muted-foreground mt-2">
//                   or click to select files
//                 </p>
//                 <p className="text-xs text-muted-foreground mt-4">
//                   Supported: PDF, DOCX, JPG, PNG, MP4, AVI, WAV, EML, XLSX, E01, and more
//                 </p>
//               </div>

//               {files.length > 0 && (
//                 <div className="space-y-2">
//                   <h3 className="font-medium">Selected Files ({files.length})</h3>
//                   {files.map((file, index) => (
//                     <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
//                       <div className="flex items-center gap-3">
//                         <FileText className="h-5 w-5 text-muted-foreground" />
//                         <div>
//                           <p className="text-sm font-medium">{file.name}</p>
//                           <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
//                         </div>
//                       </div>
//                       <Button
//                         variant="ghost"
//                         size="icon"
//                         onClick={() => removeFile(index)}
//                       >
//                         <X className="h-4 w-4" />
//                       </Button>
//                     </div>
//                   ))}
//                 </div>
//               )}

//               <div className="flex gap-2">
//                 <Button variant="outline" onClick={() => setStep(2)}>Back</Button>
//                 <Button onClick={() => setStep(4)} disabled={files.length === 0}>
//                   Next
//                 </Button>
//               </div>
//             </CardContent>
//           </Card>
//         )}

//         {/* Step 4: Review */}
//         {step === 4 && (
//           <Card>
//             <CardHeader>
//               <CardTitle>Step 4: Review & Submit</CardTitle>
//               <CardDescription>Review your evidence before submitting to blockchain</CardDescription>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <div className="space-y-2">
//                 <h3 className="font-medium">Files to Upload</h3>
//                 {files.map((file, index) => (
//                   <div key={index} className="flex items-center justify-between p-2 border rounded">
//                     <span className="text-sm">{file.name}</span>
//                     <Badge variant="secondary">{formatFileSize(file.size)}</Badge>
//                   </div>
//                 ))}
//               </div>

//               {isUploading && (
//                 <div className="space-y-2">
//                   <Label>Upload Progress</Label>
//                   <Progress value={uploadProgress} />
//                   <p className="text-sm text-muted-foreground text-center">{uploadProgress}%</p>
//                 </div>
//               )}

//               <div className="flex gap-2">
//                 <Button variant="outline" onClick={() => setStep(3)} disabled={isUploading}>
//                   Back
//                 </Button>
//                 <Button onClick={handleSubmit} disabled={isUploading}>
//                   {isUploading ? 'Uploading...' : 'Encrypt & Submit to Blockchain'}
//                 </Button>
//               </div>
//             </CardContent>
//           </Card>
//         )}

//         {/* Step 5: Success */}
//         {step === 5 && (
//           <Card>
//             <CardHeader>
//               <CardTitle>Evidence Successfully Submitted!</CardTitle>
//               <CardDescription>Your evidence has been verified on the blockchain</CardDescription>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <div className="flex items-center justify-center py-8">
//                 <CheckCircle2 className="h-24 w-24 text-success" />
//               </div>
//               <div className="space-y-2 text-center">
//                 <p className="font-medium">Transaction Hash:</p>
//                 <p className="font-mono text-sm text-muted-foreground">
//                   0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb4
//                 </p>
//                 <p className="text-sm text-muted-foreground">Block Number: 19234567</p>
//               </div>
//               <div className="flex gap-2 justify-center">
//                 <Button variant="outline" onClick={() => {
//                   setStep(1);
//                   setFiles([]);
//                   setUploadProgress(0);
//                 }}>
//                   Upload More
//                 </Button>
//                 <Button>View Evidence</Button>
//               </div>
//             </CardContent>
//           </Card>
//         )}
//       </div>
//     </DashboardLayout>
//   );
// };

// export default EvidenceUpload;



// src/pages/evidence/EvidenceUpload.tsx
import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const EvidenceUpload = () => {
  const { token } = useAuth();
  const [step, setStep] = useState(1);
  const [files, setFiles] = useState<File[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [ipfsUrl, setIpfsUrl] = useState<string | null>(null);
  const navigate = useNavigate();
  const [evidenceId, setEvidenceId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [caseNumber, setCaseNumber] = useState('');

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => {
      setFiles((prev) => [...prev, ...acceptedFiles]);
      toast.success(`${acceptedFiles.length} file(s) added`);
    },
    maxSize: 2 * 1024 * 1024 * 1024, // 2GB
  });

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const handleSubmit = async () => {
  if (!token) {
    toast.error('You must be logged in');
    return;
  }
  if (files.length === 0) {
    toast.error('Add a file first');
    return;
  }

  try {
    setIsUploading(true);
    setUploadProgress(25);

    const formData = new FormData();
    formData.append('file', files[0]);

    // ALL REQUIRED FIELDS (exact names from evidenceController.js)
if (!caseNumber.trim()) {
  toast.error('Case number is required');
  setStep(1);
  return;
}
formData.append('caseNumber', caseNumber.trim());

    formData.append('title', title || 'Untitled evidence');
    formData.append('description', (document.getElementById('description') as HTMLTextAreaElement)?.value || 'Test description');
    formData.append('category', 'document');  // ← Must be: document, image, video, audio, other
    formData.append('location', 'Test Location');
    formData.append('collectionDate', new Date().toISOString());

    const clientNameInput = document.getElementById('clientName') as HTMLInputElement | null;
const clientName = clientNameInput?.value || '';
formData.append('clientName', clientName);

    console.log('=== UPLOAD DEBUG ===');
    console.log('Token exists:', !!token);
    console.log('File:', files[0]?.name);
    console.log('FormData keys:', Array.from(formData.keys()));
    for (let [key, value] of formData.entries()) {
      console.log(key, value);
    }

    const res = await fetch('http://localhost:5000/api/evidence/upload', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    const json = await res.json();
    console.log('=== RESPONSE ===');
    console.log('Status:', res.status);
    console.log('Response:', json);

    if (!res.ok || !json.success) {
      throw new Error(json.message || `Error ${res.status}`);
    }

     setUploadProgress(100);
  setTxHash(json.data.blockchainTx);
  setIpfsUrl(json.data.ipfsUrl);
  setEvidenceId(json.data.evidence._id);
  setStep(5);
  setIsUploading(false);
  toast.success('Evidence uploaded and verified on blockchain!');
} catch (err: any) {
  setIsUploading(false);
  setUploadProgress(0);
  toast.error(err.message || 'Upload error');
}
};


  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Upload Evidence</h1>
          <p className="text-muted-foreground">Secure blockchain-verified evidence management</p>
        </div>

        {/* Progress Steps */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex justify-between mb-8">
              {[1, 2, 3, 4, 5].map((s) => (
                <div key={s} className="flex flex-col items-center flex-1">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      s <= step ? 'bg-success text-success-foreground' : 'bg-muted'
                    }`}
                  >
                    {s < step ? <CheckCircle2 className="h-5 w-5" /> : s}
                  </div>
                  <span className="text-xs mt-2 text-muted-foreground">
                    {s === 1 && 'Case'}
                    {s === 2 && 'Details'}
                    {s === 3 && 'Upload'}
                    {s === 4 && 'Review'}
                    {s === 5 && 'Submit'}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Step 1: Case Selection */}
        {step === 1 && (
          <Card>
            <CardHeader>
              <CardTitle>Step 1: Case Selection</CardTitle>
              <CardDescription>Select or create a case for this evidence</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="caseNumber">Case Number</Label>
<Input
  id="caseNumber"
  placeholder="CASE-2025-XXX"
  value={caseNumber}
  onChange={(e) => setCaseNumber(e.target.value)}
/>
              </div>
              <div>
                <Label htmlFor="clientName">Client Name</Label>
                <Input id="clientName" placeholder="Enter client name" />
              </div>
              <Button onClick={() => setStep(2)}>Next</Button>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Details */}
        {step === 2 && (
          <Card>
            <CardHeader>
              <CardTitle>Step 2: Evidence Details</CardTitle>
              <CardDescription>Provide details about the evidence</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               <div>
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. CCTV footage of lobby"
        />
      </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Detailed description of the evidence..."
                  rows={4}
                />
              </div>
              <div>
                <Label htmlFor="tags">Tags (comma-separated)</Label>
                <Input id="tags" placeholder="financial, contract, email" />
              </div>
              <div>
                <Label>Sensitivity Level</Label>
                <RadioGroup defaultValue="internal">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="public" id="public" />
                    <Label htmlFor="public">Public</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="internal" id="internal" />
                    <Label htmlFor="internal">Internal</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="classified" id="classified" />
                    <Label htmlFor="classified">Classified</Label>
                  </div>
                </RadioGroup>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button onClick={() => setStep(3)}>Next</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: File Upload */}
        {step === 3 && (
          <Card>
            <CardHeader>
              <CardTitle>Step 3: Upload Files</CardTitle>
              <CardDescription>
                Drag and drop files or click to browse. Max 2GB per file, 10GB total.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-colors ${
                  isDragActive ? 'border-success bg-success/10' : 'border-border hover:border-success/50'
                }`}
              >
                <input {...getInputProps()} />
                <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-medium">
                  {isDragActive ? 'Drop files here' : 'Drag & drop files here'}
                </p>
                <p className="text-sm text-muted-foreground mt-2">or click to select files</p>
                <p className="text-xs text-muted-foreground mt-4">
                  Supported: PDF, DOCX, JPG, PNG, MP4, AVI, WAV, EML, XLSX, E01, and more
                </p>
              </div>

              {files.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-medium">Selected Files ({files.length})</h3>
                  {files.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">{file.name}</p>
                          <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFile(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(2)}>
                  Back
                </Button>
                <Button onClick={() => setStep(4)} disabled={files.length === 0}>
                  Next
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Review */}
        {step === 4 && (
          <Card>
            <CardHeader>
              <CardTitle>Step 4: Review & Submit</CardTitle>
              <CardDescription>Review your evidence before submitting to blockchain</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h3 className="font-medium">Files to Upload</h3>
                {files.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-2 border rounded">
                    <span className="text-sm">{file.name}</span>
                    <Badge variant="secondary">{formatFileSize(file.size)}</Badge>
                  </div>
                ))}
              </div>

              {isUploading && (
                <div className="space-y-2">
                  <Label>Upload Progress</Label>
                  <Progress value={uploadProgress} />
                  <p className="text-sm text-muted-foreground text-center">{uploadProgress}%</p>
                </div>
              )}

              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep(3)} disabled={isUploading}>
                  Back
                </Button>
                <Button onClick={handleSubmit} disabled={isUploading}>
                  {isUploading ? 'Uploading...' : 'Encrypt & Submit to Blockchain'}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 5: Success */}
        {step === 5 && (
  <Card>
    <CardHeader>
      <CardTitle>Evidence Successfully Submitted!</CardTitle>
      <CardDescription>
        Your evidence has been verified on the blockchain
      </CardDescription>
    </CardHeader>
    <CardContent className="space-y-4">
      <div className="flex items-center justify-center py-8">
        <CheckCircle2 className="h-24 w-24 text-success" />
      </div>
      <div className="space-y-2 text-center">
        <p className="font-medium">Transaction Hash:</p>
        <p className="font-mono text-sm text-muted-foreground">
          {txHash ?? 'Unknown'}
        </p>
        {ipfsUrl && (
          <p className="text-sm text-muted-foreground">
            IPFS:{' '}
            <a
              href={ipfsUrl}
              target="_blank"
              rel="noreferrer"
              className="underline"
            >
              {ipfsUrl}
            </a>
          </p>
        )}
      </div>
      <div className="flex gap-2 justify-center">
        <Button
          variant="outline"
          onClick={() => {
            setStep(1);
            setFiles([]);
            setUploadProgress(0);
            setTxHash(null);
            setIpfsUrl(null);
            setEvidenceId(null);
          }}
        >
          Upload More
        </Button>
        <Button
          onClick={() => {
            if (evidenceId) {
              navigate(`/evidence/${evidenceId}`);
            }
          }}
          disabled={!evidenceId}
        >
          View Evidence
        </Button>
      </div>
    </CardContent>
  </Card>
)}
      </div>
    </DashboardLayout>
  );
};

export default EvidenceUpload;
