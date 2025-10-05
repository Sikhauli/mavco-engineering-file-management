import React, { useState, useRef, useEffect } from 'react';

const FileUpload = ({ onFileSelect, reset }) => {
  const [files, setFiles] = useState([]);
  const [progress, setProgress] = useState({});
  const [error, setError] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [documents, setDocuments] = useState([]);
  const inputRef = useRef();

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setError('');
    setIsUploading(false);
    setProgress({});

    const validFiles = selectedFiles.filter(file => {
      const isValidSize = file.size <= 3 * 1024 * 1024; // 3MB size limit
      return isValidSize;
    });

    if (validFiles.length === 0) {
      setError('Some or all of the files are invalid.');
      return;
    }
    setDocuments(validFiles);
    if (onFileSelect) {
     onFileSelect(validFiles); 
    }
    setFiles(validFiles);
    simulateFileUpload(validFiles);
  };

  useEffect(() => {
    if (reset) {
      setFiles([]);
      setProgress({});
      setError('');
      setIsUploading(false);
      setDocuments([]);
      if (inputRef.current) inputRef.current.value = '';
    }
  }, [reset]);
  

  const simulateFileUpload = (files) => {
    setIsUploading(true);
    let progressObject = {};
    files.forEach(file => {
      progressObject[file.name] = 0;
    });
    setProgress(progressObject);

    files.forEach(file => {
      let progressValue = 0;
      const interval = setInterval(() => {
        if (progressValue < 100) {
          progressValue += 10;
          setProgress(prevProgress => ({
            ...prevProgress,
            [file.name]: progressValue
          }));
        } else {
          clearInterval(interval);
        }
      }, 100);
    });
  };

  const handleRemoveFile = (fileToRemove) => {
    setFiles(files.filter(file => file !== fileToRemove));
    setProgress(prevProgress => {
      const newProgress = { ...prevProgress };
      delete newProgress[fileToRemove.name];
      return newProgress;
    });
  };

  const handleDivClick = () => {
    document.getElementById("file-input").click();
  };

  return (
    <div id="hs-file-upload-with-limited-file-size" data-hs-file-upload='{"url":"/upload","maxFilesize":1}'>
      <div className="cursor-pointer p-12 flex justify-center bg-white border border-dashed border-gray-300 rounded-xl dark:bg-neutral-800 dark:border-neutral-600" onClick={handleDivClick}>
        <div className="text-center">
          <span className="inline-flex justify-center items-center size-16 bg-gray-100 text-gray-800 rounded-full dark:bg-neutral-700 dark:text-neutral-200">
            <svg className="shrink-0 size-6" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="17 8 12 3 7 8"></polyline>
              <line x1="12" x2="12" y1="3" y2="15"></line>
            </svg>
          </span>

          <div className="mt-4 flex flex-wrap justify-center text-sm leading-6 text-gray-600">
            <span className="pe-1 font-medium text-gray-800 dark:text-neutral-200">
              Drop your files here or
            </span>
            <label htmlFor="file-input" className="bg-white font-semibold text-blue-600 hover:text-blue-700 rounded-lg decoration-2 hover:underline focus-within:outline-none focus-within:ring-2 focus-within:ring-blue-600 focus-within:ring-offset-2 dark:bg-neutral-800 dark:text-blue-500 dark:hover:text-blue-600 cursor-pointer">
              Browse
            </label>
            <input
              id="file-input"
              type="file"
              ref={inputRef}
              accept="*/*" 
              multiple
              className="hidden"
              onChange={handleFileChange}
            />
          </div>

          <p className="mt-1 text-xs text-gray-400 dark:text-neutral-400">
            Pick files up to 3MB each.
          </p>
        </div>
      </div>

      {files.length > 0 && (
        <div className="mt-4 space-y-2">
          {files.map((file) => (
            <div key={file.name} className="p-3 bg-white border border-solid border-gray-300 rounded-xl dark:bg-neutral-800 dark:border-neutral-600">
              <div className="mb-1 flex justify-between items-center">
                <div className="flex items-center gap-x-3">
                  <span className="size-10 flex justify-center items-center border border-gray-200 text-gray-500 rounded-lg dark:border-neutral-700 dark:text-neutral-500">
                    {file.type.startsWith('image/') ? (
                      <img
                        className="rounded-lg"
                        src={URL.createObjectURL(file)}
                        alt="file preview"
                        style={{ width: '50px', height: '50px' }}
                      />
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                        <path
                         stroke-linecap="round" 
                         stroke-linejoin="round" 
                         d="M7.5 3.75H6A2.25 2.25 0 0 0 3.75 6v1.5M16.5 3.75H18A2.25 2.25 0 0 1 20.25 6v1.5m0 9V18A2.25 2.25 0 0 1 18 20.25h-1.5m-9 0H6A2.25 2.25 0 0 1 3.75 18v-1.5M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" 
                        />
                      </svg>                    
                    )}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-gray-800 dark:text-white">
                      <span className="truncate inline-block max-w-[300px]">{file.name}</span>
                    </p>
                    <p className="text-xs text-gray-500 dark:text-neutral-500">{(file.size / 1024).toFixed(2)} KB</p>
                  </div>
                </div>

                <div className="flex items-center gap-x-2">
                  <button type="button" className="text-gray-500 hover:text-gray-800 focus:outline-none" onClick={() => handleRemoveFile(file)}>
                    <svg className="shrink-0 size-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 6h18"></path>
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                      <line x1="10" x2="10" y1="11" y2="17"></line>
                      <line x1="14" x2="14" y1="11" y2="17"></line>
                    </svg>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-x-3 whitespace-nowrap">
                <div className="flex w-full h-2 bg-gray-200 rounded-full overflow-hidden dark:bg-neutral-700" role="progressbar" aria-valuenow={progress[file.name] || 0} aria-valuemin="0" aria-valuemax="100">
                  <div className="flex flex-col justify-center rounded-full overflow-hidden bg-blue-600 text-xs text-white text-center transition-all duration-500" style={{ width: `${progress[file.name] || 0}%` }}></div>
                </div>
                <div className="w-10 text-end">
                  <span className="text-sm text-gray-800 dark:text-white">
                    {progress[file.name] || 0}%
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {error && (
        <div className="mt-2 text-red-500 text-xs">
          {error}
        </div>
      )}
    </div>
  );
};

export default FileUpload;
