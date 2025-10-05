import React, { useState, useEffect } from 'react';
import mammoth from 'mammoth';

const WordViewer = ({ docxUrl }) => {
  const [content, setContent] = useState('');

  useEffect(() => {
    const fetchDocx = async () => {
      const response = await fetch(docxUrl);
      const arrayBuffer = await response.arrayBuffer();
      mammoth.convertToHtml({ arrayBuffer })
        .then((result) => setContent(result.value))
        .catch((err) => console.error('Error converting DOCX:', err));
    };

    fetchDocx();
  }, [docxUrl]);

  return <div dangerouslySetInnerHTML={{ __html: content }} />;
};

export default WordViewer;
