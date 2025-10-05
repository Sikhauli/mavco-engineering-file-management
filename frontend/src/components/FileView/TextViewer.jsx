import React, { useState, useEffect } from 'react';

const TextViewer = ({ textFileUrl }) => {
  const [content, setContent] = useState('');

  useEffect(() => {
    const fetchTextFile = async () => {
      const response = await fetch(textFileUrl);
      const text = await response.text();
      setContent(text);
    };

    fetchTextFile();
  }, [textFileUrl]);

  return (
    <div>
      <pre>{content}</pre>
    </div>
  );
};

export default TextViewer;
