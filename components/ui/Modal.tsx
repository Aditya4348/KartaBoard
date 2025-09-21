import React from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm animate-fadeIn" onClick={onClose}></div>
      <div className="relative w-full max-w-2xl mx-auto my-6 bg-white dark:bg-slate-800 rounded-2xl shadow-xl animate-slideUp">
        <div className="relative flex flex-col w-full">
          {/* Header */}
          <div className="flex items-start justify-between p-5 border-b border-solid border-slate-200 dark:border-slate-700">
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{title}</h3>
            <button
              className="p-1 -mt-2 -mr-2 ml-auto bg-transparent border-0 text-slate-400 hover:text-slate-800 dark:hover:text-white text-3xl leading-none font-semibold outline-none focus:outline-none transition-opacity"
              onClick={onClose}
            >
              <span className="h-6 w-6 text-2xl block">×</span>
            </button>
          </div>
          {/* Body */}
          <div className="relative p-6 flex-auto max-h-[70vh] overflow-y-auto">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default Modal;