import React from 'react';

const FileViewer = ({ file }) => {

  const fileExtension = file.originalFileName.split('.').pop().toLowerCase();

  const fileUrl = `https://bizpilot-store.s3.us-east-2.amazonaws.com/${file.imageName}`;

  if (fileExtension === 'pdf') {
    return (
      <div>
        <h3>PDF Viewer</h3>
        <iframe src={fileUrl} width="100%" height="500px" />
      </div>
    );
  }

  if (fileExtension === 'jpg' || fileExtension === 'png' || fileExtension === 'jpeg') {
    return (
      <div>
        <h3>Image Viewer</h3>
        <img src={fileUrl} alt="file preview" width="100%" />
      </div>
    );
  }

  if (fileExtension === 'txt') {
    return (
      <div>
        <h3>Text File Viewer</h3>
        <iframe src={fileUrl} width="100%" height="500px" />
      </div>
    );
  }

  return <div>File type not supported for viewing.</div>;
};

export default FileViewer;

