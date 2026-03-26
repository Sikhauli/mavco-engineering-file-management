import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ExclamationTriangleIcon, 
  InformationCircleIcon,
  XMarkIcon,
  CheckCircleIcon,
  ShieldExclamationIcon
} from '@heroicons/react/24/outline';

// Animation variants
const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { duration: 0.2 }
  },
  exit: { 
    opacity: 0,
    transition: { duration: 0.2 }
  }
};

const modalVariants = {
  hidden: { 
    opacity: 0, 
    scale: 0.95,
    y: 20
  },
  visible: { 
    opacity: 1, 
    scale: 1,
    y: 0,
    transition: {
      type: "spring",
      duration: 0.3,
      bounce: 0.3
    }
  },
  exit: { 
    opacity: 0, 
    scale: 0.95,
    y: 20,
    transition: { duration: 0.2 }
  }
};

const ConfirmationModal = ({ 
  title, 
  message, 
  confirmText = 'Confirm', 
  cancelText = 'Cancel',
  onConfirm, 
  onCancel, 
  warning,
  type = 'warning', // 'warning', 'danger', 'info', 'success'
  icon: CustomIcon,
  confirmVariant = 'primary' // 'primary', 'danger', 'success'
}) => {
  
  // Type configurations
  const typeConfig = {
    warning: {
      icon: ExclamationTriangleIcon,
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
      borderColor: 'border-amber-200',
      bgColor: 'bg-amber-50'
    },
    danger: {
      icon: ShieldExclamationIcon,
      iconBg: 'bg-red-100',
      iconColor: 'text-red-600',
      borderColor: 'border-red-200',
      bgColor: 'bg-red-50'
    },
    info: {
      icon: InformationCircleIcon,
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
      borderColor: 'border-blue-200',
      bgColor: 'bg-blue-50'
    },
    success: {
      icon: CheckCircleIcon,
      iconBg: 'bg-green-100',
      iconColor: 'text-green-600',
      borderColor: 'border-green-200',
      bgColor: 'bg-green-50'
    }
  };

  // Button variant configurations
  const buttonConfig = {
    primary: {
      bg: 'bg-green-600 hover:bg-green-700',
      focus: 'focus:ring-green-500',
      text: 'text-white'
    },
    danger: {
      bg: 'bg-red-600 hover:bg-red-700',
      focus: 'focus:ring-red-500',
      text: 'text-white'
    },
    success: {
      bg: 'bg-emerald-600 hover:bg-emerald-700',
      focus: 'focus:ring-emerald-500',
      text: 'text-white'
    }
  };

  const config = typeConfig[type] || typeConfig.warning;
  const buttonStyle = buttonConfig[confirmVariant] || buttonConfig.primary;
  const Icon = CustomIcon || config.icon;

  return (
    <motion.div
      variants={overlayVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
      onClick={onCancel}
    >
      <motion.div
        variants={modalVariants}
        className="bg-white rounded-xl shadow-2xl max-w-sm w-full mx-4 border border-gray-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with gradient line */}
        <div className={`h-1.5 w-full bg-gradient-to-r ${config.bgColor}`} />

        <div className="p-4">
          {/* Icon and Title */}
          <div className="flex items-start gap-3 mb-3">
            <div className={`shrink-0 w-8 h-8 ${config.iconBg} rounded-lg flex items-center justify-center`}>
              <Icon className={`w-4 h-4 ${config.iconColor}`} />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-gray-900 leading-tight">
                {title}
              </h3>
            </div>
            <button
              onClick={onCancel}
              className="shrink-0 p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <XMarkIcon className="w-4 h-4" />
            </button>
          </div>

          {/* Message */}
          <div className="ml-11 mb-4">
            <p className="text-xs text-gray-600 leading-relaxed">
              {message}
            </p>
          </div>

          {/* Warning/Info Box */}
          {warning && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`ml-11 mb-4 p-3 ${config.bgColor} rounded-lg border ${config.borderColor}`}
            >
              <div className="flex items-start gap-2">
                <InformationCircleIcon className={`w-3.5 h-3.5 ${config.iconColor} shrink-0 mt-0.5`} />
                <p className="text-xxs text-gray-700 leading-relaxed">
                  {warning}
                </p>
              </div>
            </motion.div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-2 ml-11">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onCancel}
              className="px-3 py-1.5 text-xxs font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-gray-400"
            >
              {cancelText}
            </motion.button>
            
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onConfirm}
              className={`px-3 py-1.5 text-xxs font-medium ${buttonStyle.text} ${buttonStyle.bg} rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-1 ${buttonStyle.focus} shadow-sm`}
            >
              {confirmText}
            </motion.button>
          </div>
        </div>

        {/* Decorative corner accent */}
        <div className="absolute top-0 right-0 w-12 h-12 overflow-hidden pointer-events-none">
          <div className={`absolute top-0 right-0 w-6 h-6 bg-gradient-to-br ${config.bgColor} transform rotate-45 translate-x-3 -translate-y-3`} />
        </div>
      </motion.div>
    </motion.div>
  );
};

// Optional: Export a hook to use the modal easily
export const useConfirmationModal = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [config, setConfig] = React.useState({});

  const showConfirmation = (options) => {
    setConfig(options);
    setIsOpen(true);
  };

  const hideConfirmation = () => {
    setIsOpen(false);
  };

  const ConfirmationModalComponent = () => (
    <AnimatePresence mode="wait">
      {isOpen && (
        <ConfirmationModal
          {...config}
          onCancel={() => {
            config.onCancel?.();
            hideConfirmation();
          }}
          onConfirm={() => {
            config.onConfirm?.();
            hideConfirmation();
          }}
        />
      )}
    </AnimatePresence>
  );

  return {
    showConfirmation,
    hideConfirmation,
    ConfirmationModal: ConfirmationModalComponent
  };
};

export default ConfirmationModal;