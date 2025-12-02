// import React from 'react';

// const ConfirmationModal = ({ title, message, confirmText, onConfirm, onCancel, warning }) => {
//   return (
//     <div className="bg-white rounded-xl shadow-2xl p-4 max-w-sm mx-4 border border-gray-100">
//       <div className="flex items-center mb-3">
//         <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center mr-3">
//           <span className="text-green-500 text-sm">⚠️</span>
//         </div>
//         <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
//       </div>
      
//       <p className="text-xs text-gray-600 mb-4 leading-relaxed">
//         {message}
//       </p>
      
//       {warning && (
//         <div className="bg-amber-50 border border-amber-200 rounded-lg p-2 mb-4">
//           <div className="flex items-start">
//             <span className="text-amber-600 text-xs mr-1 flex-shrink-0">ℹ️</span>
//             <p className="text-xs text-amber-800">{warning}</p>
//           </div>
//         </div>
//       )}
      
//       <div className="flex gap-2 justify-end">
//         <button 
//           onClick={onCancel}
//           className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
//         >
//           Cancel
//         </button>
//         <button 
//           onClick={onConfirm}
//           className="px-3 py-1.5 text-xs font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors duration-200 focus:outline-none focus:ring-1 focus:ring-green-500"
//         >
//           {confirmText}
//         </button>
//       </div>
//     </div>
//   );
// };

// export default ConfirmationModal;






import React from 'react';

const ConfirmationModal = ({ title, message, confirmText, onConfirm, onCancel, warning }) => {
  return (
    <div className="bg-white rounded-xl shadow-2xl p-4 max-w-sm mx-4 border border-gray-100">
      <div className="flex items-center mb-3">
        <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center mr-3">
          <span className="text-green-500 text-sm">⚠️</span>
        </div>
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
      </div>
      
      <p className="text-xs text-gray-600 mb-4 leading-relaxed">
        {message}
      </p>
      
      {warning && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-2 mb-4">
          <div className="flex items-start">
            <span className="text-amber-600 text-xs mr-1 flex-shrink-0">ℹ️</span>
            <p className="text-xs text-amber-800">{warning}</p>
          </div>
        </div>
      )}
      
      <div className="flex gap-2 justify-end">
        <button 
          onClick={onCancel}
          className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200"
        >
          Cancel
        </button>
        <button 
          onClick={onConfirm}
          className="px-3 py-1.5 text-xs font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors duration-200 focus:outline-none focus:ring-1 focus:ring-green-500"
        >
          {confirmText}
        </button>
      </div>
    </div>
  );
};

export default ConfirmationModal;