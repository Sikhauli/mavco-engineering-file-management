const ImageViewer = ({ imageUrl }) => (
    <div>
      <img src={imageUrl} alt="File Preview" style={{ maxWidth: '100%', maxHeight: '500px' }} />
    </div>
  );
  
  export default ImageViewer;
  